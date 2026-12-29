# infra/modules/api/outputs.tf - What the environments, the edge, and deploys read from the API.


# The edge stack reads the API domain from SSM; deploys need the function names
output "api_domain" { value = replace(aws_apigatewayv2_api.main.api_endpoint, "https://", "") }
output "api_function" { value = aws_lambda_function.api.function_name }
output "trigger_function" { value = aws_lambda_function.trigger.function_name }
output "trigger_arn" { value = aws_lambda_function.trigger.arn }
output "api_function_name" { value = aws_lambda_function.api.function_name }
