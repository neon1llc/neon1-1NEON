# infra/modules/api/http.tf - The HTTP API, its routes and throttles, and its access log.


# HTTP API: the cheapest API Gateway, enough for a Lambda proxy
resource "aws_apigatewayv2_api" "main" {
  name          = var.name
  protocol_type = "HTTP"
  # Only CloudFront should call this; the execute-api URL serves no cookies and no CORS
}

# Lambda proxy with the 2.0 payload Hono's adapter expects; timeout matches the function
resource "aws_apigatewayv2_integration" "api" {
  api_id                 = aws_apigatewayv2_api.main.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
  timeout_milliseconds   = 28000
}

# The path keeps its /1NEON/api prefix all the way to Hono
resource "aws_apigatewayv2_route" "api" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "ANY /1NEON/api/{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

# The public sign-up form gets its own route, so it can have a much lower throttle than the rest
resource "aws_apigatewayv2_route" "signup" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "POST /1NEON/api/auth/signup"
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

# The public forms and their human check get their own routes for the same reason: a flood of one can't
# run the API, or the check's table behind it, at the default rate
locals {
  public_form_routes = toset([
    "POST /1NEON/api/contact", "POST /1NEON/api/bug", "POST /1NEON/api/feedback",
    "ANY /1NEON/api/check/challenge/{action}", "POST /1NEON/api/check/address", "POST /1NEON/api/check/code", "POST /1NEON/api/check/confirm",
  ])
}

# These routes need no sign-in, since a visitor sends them
resource "aws_apigatewayv2_route" "public_form" {
  for_each  = local.public_form_routes
  api_id    = aws_apigatewayv2_api.main.id
  route_key = each.value
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

# Stripe's payment notices have their own route, so the rest of the traffic never uses up their share
resource "aws_apigatewayv2_route" "stripe" {
  api_id    = aws_apigatewayv2_api.main.id
  route_key = "POST /1NEON/api/billing/stripe"
  target    = "integrations/${aws_apigatewayv2_integration.api.id}"
}

# One JSON line per request, for incident review
resource "aws_cloudwatch_log_group" "access" {
  name              = "/aws/apigateway/${var.name}"
  retention_in_days = var.log_retention_days
}

# The default stage deploys every change on its own
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.main.id
  name        = "$default"
  auto_deploy = true

  # A cheap abuse limit until WAF is worth turning on
  default_route_settings {
    throttling_rate_limit  = 50
    throttling_burst_limit = 100
  }

  # Sign-up across everyone: a request a second, a few at once. The app's own counters cap it per
  # address, per email, and per day on top of this. Changing the stage needs the deploy role's
  # API Gateway log-delivery permissions (neon1-aws-core github/portal.tf, ApiLogDelivery)
  route_settings {
    route_key              = aws_apigatewayv2_route.signup.route_key
    throttling_rate_limit  = 1
    throttling_burst_limit = 5
  }

  # Payment notices, apart from the default's share
  route_settings {
    route_key              = aws_apigatewayv2_route.stripe.route_key
    throttling_rate_limit  = 50
    throttling_burst_limit = 100
  }

  # Each form and check route across everyone: five requests a second, ten at once
  dynamic "route_settings" {
    for_each = local.public_form_routes
    content {
      route_key              = aws_apigatewayv2_route.public_form[route_settings.value].route_key
      throttling_rate_limit  = 5
      throttling_burst_limit = 10
    }
  }

  # Request ID, caller, route, status, latency, and integration errors; no bodies or cookies
  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.access.arn
    format = jsonencode({
      requestId = "$context.requestId", ip = "$context.identity.sourceIp", method = "$context.httpMethod",
      path      = "$context.path", status = "$context.status", latency = "$context.responseLatency", error = "$context.integrationErrorMessage"
    })
  }
}

# Let this API, and only this API, invoke the function
resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowHttpApi"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.main.execution_arn}/*/*"
}
