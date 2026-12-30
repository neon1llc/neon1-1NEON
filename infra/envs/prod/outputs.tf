# infra/envs/prod/outputs.tf - Names the deploy workflow and people need after an apply.


output "app_bucket" {
  description = "Bucket the deploy copies the app into"
  value       = module.hosting.bucket
}

output "docs_bucket" {
  description = "Bucket holding client documents"
  value       = module.storage.bucket
}

output "api_function" {
  description = "Name of the API's function"
  value       = module.api.api_function
}

output "trigger_function" {
  description = "Name of the sign-up trigger's function"
  value       = module.api.trigger_function
}

output "api_domain" {
  description = "Host the edge forwards API requests to"
  value       = module.api.api_domain
}

output "user_pool_id" {
  description = "ID of the sign-in user pool"
  value       = module.auth.user_pool_id
}

output "client_id" {
  description = "ID of the web app's sign-in client"
  value       = module.auth.client_id
}

# The toll-free number texts come from, for its registration
output "sms_number" {
  description = "Number texts are sent from"
  value       = module.sms.number
}
