# infra/modules/api/outputs.tf - What the environments, the edge, and deploys read from the API.


# The edge stack reads the API domain from SSM; deploys need the function names
output "api_domain" {
  description = "Host the edge forwards API requests to"
  value       = replace(aws_apigatewayv2_api.main.api_endpoint, "https://", "")
}

output "api_function" {
  description = "Name of the API's function"
  value       = aws_lambda_function.api.function_name
}

output "worker_function" {
  description = "Name of the worker's function"
  value       = aws_lambda_function.worker.function_name
}

output "erased_function" {
  description = "Name of the function bright asks to end a sign-in"
  value       = aws_lambda_function.erased.function_name
}

output "trigger_function" {
  description = "Name of the sign-up trigger's function"
  value       = aws_lambda_function.trigger.function_name
}

output "after_report_function" {
  description = "Name of the function that cleans a reported account"
  value       = aws_lambda_function.after_report.function_name
}

output "trigger_arn" {
  description = "ARN of the sign-up trigger's function"
  value       = aws_lambda_function.trigger.arn
}

output "api_function_name" {
  description = "Name of the API's function"
  value       = aws_lambda_function.api.function_name
}
