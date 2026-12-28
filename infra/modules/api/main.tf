# infra/modules/api/main.tf - The API: one Lambda behind an HTTP API, reached through CloudFront at
# /1NEON/api/*. Terraform creates the functions with a placeholder; the deploy workflow ships the
# real code.

# Inputs: names, the table, the documents bucket, mail, and the user pool
variable "name" { type = string }
variable "env" { type = string }
variable "table_arn" { type = string }
variable "table_name" { type = string }
variable "docs_bucket_arn" { type = string }
variable "docs_bucket" { type = string }
# Whether the documents bucket is scanned; on unless an environment says otherwise, so a forgotten
# argument can't switch scanning off. Must match the storage module's setting
variable "malware_scan" {
  type    = bool
  default = true
}
variable "split_passes" {
  description = "Run the timed passes (charges, reminders) apart from the mail, as a second run each minute. Turn on only once code that reads the event's `pass` is live, and off before any rollback to older code: two runs of that code could charge an invoice while its payment is still being recorded."
  type        = bool
  default     = false
}
variable "public_url" { type = string }
# The app client of a private site's sign-in gate on this pool, whose code emails link back to it (dev only)
variable "gate_client_id" {
  type    = string
  default = ""
}
# Bright's app client on this pool (neon1-bright infra/envs/<env>), whose code emails name Bright and link to it
variable "bright_client_id" {
  type    = string
  default = ""
}
variable "auth_domain" { type = string }
variable "mail_from" { type = string }
variable "ses_identity_arn" { type = string }
variable "ses_configuration_set" { type = string }
variable "operator_emails" { type = string }
variable "user_pool_id" { type = string }
variable "user_pool_arn" { type = string }
variable "client_id" { type = string }
# The toll-free number texts come from (its ARN)
variable "sms_number_arn" { type = string }
variable "sms_number" { type = string }
variable "sms_inbound_topic_arn" { type = string }
variable "sms_allowlist_parameter" {
  type    = string
  default = ""
}
# Whether the API offers texts. Off until the number's toll-free registration is approved, so the
# profile says texts aren't available instead of sending codes carriers will drop
variable "texts_live" {
  type    = bool
  default = false
}
# The shared AI credit ledger (neon1-credits-<stage>, one table across Bright, 1NEON and admin). Empty keeps Trin on its
# own monthly ceilings above; set, they draw on each account's free allowance and paid credit instead
variable "guard_table_name" {
  description = "The shared table of who may not sign up; empty leaves the bundled list only"
  type        = string
  default     = ""
}

variable "guard_table_arn" {
  type    = string
  default = ""
}

variable "credits_table_arn" {
  type    = string
  default = ""
}
variable "credits_table_name" {
  type    = string
  default = ""
}
# Each account's free AI credit a month and all accounts' free credit together, in millionths of a dollar
variable "ai_free_monthly_micro" {
  type    = number
  default = 750000
}
variable "ai_free_pool_micro" {
  type    = number
  default = 15000000
}
# Trin, the project assistant: its answering model (a model or inference profile ID, such as qwen.qwen3-next-80b-a3b) and
# the embedding model it searches an organization's own work with. Empty keeps Trin off
variable "trin_model" {
  type    = string
  default = ""
}
variable "trin_embed" {
  type    = string
  default = "amazon.titan-embed-text-v2:0"
}
# The month's ceiling for Trin's estimated model spend, in dollars
variable "trin_monthly_usd" {
  type    = number
  default = 5
}
# neon1's Pushover app token and user key (SecureStrings kept outside this stack, in /neon1-notify/<env>/), which
# the API reads at cold start to push chat alerts to neon1's phone. Empty keeps chat alerts to email only
# neon1's alert service function (neon1-notify). When set, alerts to neon1 go through it and this role may invoke it
variable "notify_function_arn" {
  type    = string
  default = ""
}

# neon1-verify. Set, a sign-in passes the browser and this role may invoke that one function
variable "verify_function_arn" {
  type    = string
  default = ""
}

# Whether the site's public forms use neon1-verify's human check and email code
variable "human_check" {
  type    = bool
  default = false
}

# Reply-by-email for project messages: neon1-notify's reply domain and the SSM SecureString holding its signing
# secret, which the API uses to sign each person's Reply-To. Empty leaves those emails without one
variable "reply_domain" {
  type    = string
  default = ""
}
variable "reply_secret_parameter" {
  type    = string
  default = ""
}

variable "pushover_token_parameter" {
  type    = string
  default = ""
}
variable "pushover_user_parameter" {
  type    = string
  default = ""
}
# Where locked copies of signed and billing records go
variable "records_bucket" { type = string }
# Prospect sign-up (apps/api/src/routes/signup.ts): off unless turned on here, and shut anyway until the
# Turnstile secret below holds a real value
variable "signup" {
  type    = bool
  default = false
}
variable "turnstile_site_key" {
  description = "Cloudflare Turnstile site key for the sign-up form (public)."
  type        = string
  default     = ""
}

# The permission ceiling on both function roles (neon1-aws-core github/); dev has its own
variable "boundary" {
  type    = string
  default = "neon1-boundary-1neon"
}
variable "records_bucket_arn" { type = string }
# Refuse requests that don't carry CloudFront's secret header. Turn on only once the edge sends it
# (neon1-aws-core site/ or site-dev/ applied after this stack), or the portal stops answering
variable "origin_lock" {
  type    = bool
  default = false
}
variable "log_retention_days" {
  type    = number
  default = 90
}

# Account and region, for ARNs that can't come from another resource
data "aws_region" "current" {}
# The account ID, for ARNs built from names
data "aws_caller_identity" "current" {}

# Placeholders until the first deploy. The trigger lets only our own invites through
data "archive_file" "api_placeholder" {
  type                    = "zip"
  output_path             = "${path.module}/.placeholder-api.zip"
  source_content_filename = "index.mjs"
  source_content          = "export const handler = async () => ({ statusCode: 503, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'starting', message: '1NEON is starting. Try again in a minute.' }) });\n"
}

# Admits only AdminCreateUser, so nobody self-registers before real code ships
data "archive_file" "trigger_placeholder" {
  type                    = "zip"
  output_path             = "${path.module}/.placeholder-trigger.zip"
  source_content_filename = "index.mjs"
  source_content          = "export const handler = async (e) => { if (e.triggerSource === 'PreSignUp_AdminCreateUser') return e; throw new Error('Not invited'); };\n"
}

# --- Roles ---

# Only Lambda may assume the API's role
data "aws_iam_policy_document" "lambda_trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# One role per function, each with only what that function does
resource "aws_iam_role" "api" {
  name               = "${var.name}-api"
  assume_role_policy = data.aws_iam_policy_document.lambda_trust.json
  # The ceiling set in neon1-aws-core; this stack can't create or change the role without it
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# The pre sign-up trigger's role
resource "aws_iam_role" "trigger" {
  name               = "${var.name}-auth-trigger"
  assume_role_policy = data.aws_iam_policy_document.lambda_trust.json
  # The ceiling set in neon1-aws-core; this stack can't create or change the role without it
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# The API: its table, client files under t/, invites in Cognito, and mail from our identity
data "aws_iam_policy_document" "api" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.api.arn}:*"]
  }
  statement {
    sid       = "Table"
    actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query", "dynamodb:BatchGetItem", "dynamodb:ConditionCheckItem"]
    resources = [var.table_arn, "${var.table_arn}/index/*"]
  }
  statement {
    sid       = "Docs"
    actions   = ["s3:GetObject", "s3:GetObjectAttributes", "s3:PutObject", "s3:DeleteObject", "s3:GetObjectTagging"]
    resources = ["${var.docs_bucket_arn}/t/*"]
  }
  # Locked copies of signed agreements, approvals, invoices, and payments; written once, never deleted
  statement {
    sid       = "Records"
    actions   = ["s3:PutObject", "s3:PutObjectRetention"]
    resources = ["${var.records_bucket_arn}/*"]
  }
  # Stripe's keys, read once per cold start
  statement {
    sid       = "StripeKeys"
    actions   = ["ssm:GetParameters"]
    resources = [aws_ssm_parameter.stripe_key.arn, aws_ssm_parameter.stripe_webhook.arn, aws_ssm_parameter.turnstile_secret.arn]
  }
  # The dev API reads its allowed SMS destinations from a separately managed SecureString
  dynamic "statement" {
    for_each = var.sms_allowlist_parameter == "" ? [] : [var.sms_allowlist_parameter]
    content {
      sid       = "SmsAllowlist"
      actions   = ["ssm:GetParameters"]
      resources = ["arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${statement.value}"]
    }
  }
  # neon1's alert service: this one function, nothing else
  dynamic "statement" {
    for_each = var.notify_function_arn == "" ? [] : [var.notify_function_arn]
    content {
      sid       = "NotifyInvoke"
      actions   = ["lambda:InvokeFunction"]
      resources = [statement.value]
    }
  }
  dynamic "statement" {
    for_each = var.verify_function_arn == "" ? [] : [var.verify_function_arn]
    content {
      sid       = "VerifyInvoke"
      actions   = ["lambda:InvokeFunction"]
      resources = [statement.value]
    }
  }
  # neon1-notify's reply secret, to sign project messages' Reply-To addresses
  dynamic "statement" {
    for_each = var.reply_secret_parameter == "" ? [] : [var.reply_secret_parameter]
    content {
      sid       = "ReplySecret"
      actions   = ["ssm:GetParameters"]
      resources = ["arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${statement.value}"]
    }
  }
  # The Pushover keys for chat alerts, when this environment has them
  dynamic "statement" {
    for_each = var.pushover_token_parameter == "" || var.pushover_user_parameter == "" ? [] : [[var.pushover_token_parameter, var.pushover_user_parameter]]
    content {
      sid       = "PushoverKeys"
      actions   = ["ssm:GetParameters"]
      resources = [for p in statement.value : "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${p}"]
    }
  }
  # SecureString decryption, only through SSM
  statement {
    sid       = "StripeKeysDecrypt"
    actions   = ["kms:Decrypt"]
    resources = ["arn:aws:kms:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:key/*"]
    condition {
      test     = "StringEquals"
      variable = "kms:ViaService"
      values   = ["ssm.${data.aws_region.current.region}.amazonaws.com"]
    }
  }
  statement {
    sid       = "Directory"
    actions   = ["cognito-idp:AdminGetUser", "cognito-idp:AdminCreateUser", "cognito-idp:AdminDisableUser", "cognito-idp:AdminEnableUser", "cognito-idp:AdminUserGlobalSignOut", "cognito-idp:AdminSetUserMFAPreference", "cognito-idp:AdminDeleteUser", "cognito-idp:AdminListGroupsForUser"]
    resources = [var.user_pool_arn]
  }
  # Texts only where this environment's sender is explicitly enabled
  dynamic "statement" {
    for_each = var.sms_number_arn == "" ? [] : [var.sms_number_arn]
    content {
      sid       = "Texts"
      actions   = ["sms-voice:SendTextMessage"]
      resources = [statement.value]
    }
  }
  # Mail from notify.neon1.tech. A message with attachments (a bug report with screenshots) goes out as a raw message, which SES
  # authorizes as ses:SendRawEmail, so both actions are allowed. SES also checks the recipient's identity when it's verified in this
  # account, so sends to @neon1.tech (the operators) need neon1.tech and its address identities too
  statement {
    sid       = "Mail"
    actions   = ["ses:SendEmail", "ses:SendRawEmail"]
    resources = [var.ses_identity_arn, "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:identity/neon1.tech", "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:identity/*@neon1.tech", "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:configuration-set/${var.ses_configuration_set}"]
    # The sender must be on the notify subdomain: the neon1.tech identities above are here only as recipients
    condition {
      test     = "StringLike"
      variable = "ses:FromAddress"
      values   = ["*@notify.neon1.tech"]
    }
  }
  # Who may not sign up, shared with Bright and admin: read at sign-up, review requests written
  dynamic "statement" {
    for_each = var.guard_table_arn == "" ? [] : [var.guard_table_arn]
    content {
      sid       = "SignupGuard"
      actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"]
      resources = [statement.value]
    }
  }
  # The AI credit ledger: reads, and appends of entries (never deletes). Its table is shared with Bright and admin
  dynamic "statement" {
    for_each = var.credits_table_arn == "" ? [] : [var.credits_table_arn]
    content {
      sid       = "Credits"
      actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"]
      resources = [statement.value, "${statement.value}/index/*"]
    }
  }
  # Trin: its answering model through its US profile, and the embedding model it searches with
  dynamic "statement" {
    for_each = var.trin_model == "" ? [] : [var.trin_model]
    content {
      sid     = "Trin"
      actions = ["bedrock:InvokeModel"]
      resources = [
        "arn:aws:bedrock:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:inference-profile/${statement.value}",
        "arn:aws:bedrock:us-*::foundation-model/${replace(statement.value, "/^(us|global)\\./", "")}",
        "arn:aws:bedrock:${data.aws_region.current.region}::foundation-model/${var.trin_embed}",
      ]
    }
  }
}

# Attach the API policy to the API role
resource "aws_iam_role_policy" "api" {
  role   = aws_iam_role.api.id
  policy = data.aws_iam_policy_document.api.json
}

# The trigger only looks up whether an email was invited
data "aws_iam_policy_document" "trigger" {
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.trigger.arn}:*"]
  }
  statement {
    actions   = ["dynamodb:GetItem"]
    resources = [var.table_arn]
  }
}

# Attach the trigger policy to the trigger role
resource "aws_iam_role_policy" "trigger" {
  role   = aws_iam_role.trigger.id
  policy = data.aws_iam_policy_document.trigger.json
}

# --- Stripe keys ---

# Placeholders Terraform creates once; the real values are put in by hand (aws ssm put-parameter
# --overwrite) and never pass through Terraform state, the repo, or chat. Until then online payment is off
resource "aws_ssm_parameter" "stripe_key" {
  name        = "/1neon/${var.env}/stripe/secret-key"
  description = "Stripe restricted key (rk_live_...): write on Checkout Sessions, PaymentIntents, SetupIntents, Customers, and PaymentMethods; read on Charges and Balance"
  type        = "SecureString"
  value       = "unset"
  # A new description would write the key again, so that is left alone too
  lifecycle { ignore_changes = [value, description] }
}

# The webhook endpoint's signing secret (whsec_...), from the Stripe Dashboard
resource "aws_ssm_parameter" "stripe_webhook" {
  name        = "/1neon/${var.env}/stripe/webhook-secret"
  description = "Stripe webhook signing secret for /1NEON/api/billing/stripe"
  type        = "SecureString"
  value       = "unset"
  lifecycle { ignore_changes = [value] }
}

# Cloudflare Turnstile's secret for the sign-up form. Same pattern: a placeholder here, the real value put in
# by hand. Dev starts with Cloudflare's published test secret (it passes every check and protects nothing)
resource "aws_ssm_parameter" "turnstile_secret" {
  name        = "/1neon/${var.env}/turnstile/secret-key"
  description = "Cloudflare Turnstile secret key for the 1NEON sign-up form"
  type        = "SecureString"
  value       = var.env == "dev" ? "1x0000000000000000000000000000000AA" : "unset"
  lifecycle { ignore_changes = [value] }
}

# --- Origin lock ---

# CloudFront adds this to every request it sends the API (x-origin-verify), so the API's own AWS
# address can refuse anything that skipped CloudFront. The edge stack reads it from SSM
resource "random_password" "origin_secret" {
  length  = 48
  special = false
}

# Kept in SSM so the CloudFront stack outside this repo can read it and send it
resource "aws_ssm_parameter" "origin_secret" {
  name        = "/1neon/${var.env}/origin_secret"
  description = "Secret header CloudFront adds to 1NEON API requests"
  type        = "SecureString"
  value       = random_password.origin_secret.result
}

# --- Held numbers ---

# Keys the identifier a deleted account's number is held as for 30 days. Replacing it frees current holds
resource "random_password" "phone_hold" {
  length  = 48
  special = false
}

# --- Functions ---

# Log groups are declared so retention is set; the default keeps logs forever
resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${var.name}-api"
  retention_in_days = var.log_retention_days
}

# The trigger's logs, kept as long as the API's
resource "aws_cloudwatch_log_group" "trigger" {
  name              = "/aws/lambda/${var.name}-auth-trigger"
  retention_in_days = var.log_retention_days
}

# 1 GB arm64: faster cold starts for pennies at this traffic
resource "aws_lambda_function" "api" {
  function_name = "${var.name}-api"
  role          = aws_iam_role.api.arn
  runtime       = "nodejs24.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  memory_size   = 1024
  # Room for a Neo question (24 seconds at most) inside the HTTP API's 30-second ceiling
  timeout  = 28
  filename = data.archive_file.api_placeholder.output_path

  # Everything config.ts reads; connection reuse keeps SDK calls fast between invocations
  environment {
    variables = merge({
      APP_ENV             = var.env
      TABLE_NAME          = var.table_name
      DOCS_BUCKET         = var.docs_bucket
      MALWARE_SCAN        = var.malware_scan ? "on" : "off"
      USER_POOL_ID        = var.user_pool_id
      USER_POOL_CLIENT_ID = var.client_id
      AUTH_DOMAIN         = var.auth_domain
      PUBLIC_URL          = var.public_url
      MAIL_FROM           = var.mail_from
      # Bug reports go to the bugs@ alias on neon1's Workspace (the API falls back to hello@ when unset)
      BUG_TO = "bugs@neon1.tech"
      # Feedback goes to the feedback@ alias (the API falls back to hello@ when unset)
      FEEDBACK_TO                         = "feedback@neon1.tech"
      SES_CONFIGURATION_SET               = var.ses_configuration_set
      SMS_FROM                            = var.texts_live ? var.sms_number_arn : ""
      OPERATOR_EMAILS                     = var.operator_emails
      TRIN_MODEL                          = var.trin_model
      TRIN_EMBED                          = var.trin_embed
      TRIN_MONTHLY_USD                    = tostring(var.trin_monthly_usd)
      SIGNUP_GUARD_TABLE                  = var.guard_table_name
      CREDITS_TABLE                       = var.credits_table_name
      AI_FREE_MONTHLY_MICRO               = tostring(var.ai_free_monthly_micro)
      AI_FREE_POOL_MICRO                  = tostring(var.ai_free_pool_micro)
      RECORDS_BUCKET                      = var.records_bucket
      STRIPE_KEY_PARAM                    = aws_ssm_parameter.stripe_key.name
      STRIPE_WEBHOOK_PARAM                = aws_ssm_parameter.stripe_webhook.name
      SIGNUP                              = var.signup ? "on" : "off"
      TURNSTILE_SITE_KEY                  = var.turnstile_site_key
      TURNSTILE_SECRET_PARAM              = aws_ssm_parameter.turnstile_secret.name
      NOTIFY_FUNCTION                     = var.notify_function_arn
      VERIFY_FUNCTION                     = var.verify_function_arn
      HUMAN_CHECK                         = var.human_check ? "1" : ""
      PUSHOVER_TOKEN_PARAM                = var.pushover_token_parameter
      PUSHOVER_USER_PARAM                 = var.pushover_user_parameter
      REPLY_DOMAIN                        = var.reply_domain
      REPLY_SECRET_PARAM                  = var.reply_secret_parameter
      ORIGIN_SECRET                       = random_password.origin_secret.result
      PHONE_HOLD_KEY                      = random_password.phone_hold.result
      ORIGIN_LOCK                         = var.origin_lock ? "on" : "off"
      NODE_OPTIONS                        = "--enable-source-maps"
      AWS_NODEJS_CONNECTION_REUSE_ENABLED = "1"
      }, var.texts_live ? {
      SMS_NUMBER          = var.sms_number
      SMS_ALLOWLIST_PARAM = var.sms_allowlist_parameter
    } : {})
  }

  # JSON logs into the declared group, so retention applies
  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.api.name
  }

  # Code ships through the deploy workflow, not Terraform
  lifecycle { ignore_changes = [filename, source_code_hash] }
}

# Inbound SMS replies invoke the API through a private SNS subscription
resource "aws_lambda_permission" "sms_inbound" {
  count         = var.texts_live ? 1 : 0
  statement_id  = "AllowInboundSms"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "sns.amazonaws.com"
  source_arn    = var.sms_inbound_topic_arn
}

# Replies to texts reach the API only while texts are live
resource "aws_sns_topic_subscription" "sms_inbound" {
  count      = var.texts_live ? 1 : 0
  topic_arn  = var.sms_inbound_topic_arn
  protocol   = "lambda"
  endpoint   = aws_lambda_function.api.arn
  depends_on = [aws_lambda_permission.sms_inbound]
}

# Cognito waits on this during sign-up, so keep it small and quick
resource "aws_lambda_function" "trigger" {
  function_name = "${var.name}-auth-trigger"
  role          = aws_iam_role.trigger.arn
  runtime       = "nodejs24.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  memory_size   = 512
  timeout       = 5
  filename      = data.archive_file.trigger_placeholder.output_path

  environment {
    variables = { TABLE_NAME = var.table_name, PUBLIC_URL = var.public_url, GATE_CLIENT_ID = var.gate_client_id, BRIGHT_CLIENT_ID = var.bright_client_id }
  }

  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.trigger.name
  }

  lifecycle { ignore_changes = [filename, source_code_hash] }
}

# --- HTTP API ---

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

resource "aws_apigatewayv2_route" "public_form" {
  for_each  = local.public_form_routes
  api_id    = aws_apigatewayv2_api.main.id
  route_key = each.value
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

# --- Outbox worker ---

# Once a minute the same function sends what the outbox holds (emails, texts, invitations), and in a second run of its
# own (split_passes) goes over every organization (automatic charges, reminders). Requests only queue messages, so a slow provider
# never holds one up. Scheduled rules cost nothing
resource "aws_cloudwatch_event_rule" "outbox" {
  name                = "${var.name}-outbox"
  description         = "Send queued 1NEON notifications and invitations"
  schedule_expression = "rate(1 minute)"
}

# The schedule's target is the API function; the handler tells the callers apart by source, and the two runs by pass
resource "aws_cloudwatch_event_target" "outbox" {
  rule = aws_cloudwatch_event_rule.outbox.name
  arn  = aws_lambda_function.api.arn
  # Without the split, the plain schedule event: one run does everything, in order
  input = var.split_passes ? jsonencode({ source = "aws.events", pass = "queue" }) : null
  # A missed minute is covered by the next one, so no retries of a stale pass
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 0
  }
}

resource "aws_cloudwatch_event_target" "sweeps" {
  count = var.split_passes ? 1 : 0
  rule  = aws_cloudwatch_event_rule.outbox.name
  arn   = aws_lambda_function.api.arn
  input = jsonencode({ source = "aws.events", pass = "sweeps" })
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 0
  }
}

# Only this rule may invoke the function from EventBridge
resource "aws_lambda_permission" "outbox" {
  statement_id  = "AllowOutboxSchedule"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.outbox.arn
}

# The edge stack reads the API domain from SSM; deploys need the function names
output "api_domain" { value = replace(aws_apigatewayv2_api.main.api_endpoint, "https://", "") }
output "api_function" { value = aws_lambda_function.api.function_name }
output "trigger_function" { value = aws_lambda_function.trigger.function_name }
output "trigger_arn" { value = aws_lambda_function.trigger.arn }
output "api_function_name" { value = aws_lambda_function.api.function_name }
