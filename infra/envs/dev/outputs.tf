# infra/envs/dev/outputs.tf - Names the dev deploy needs after an apply.


output "app_bucket" {
  description = "Bucket the deploy copies the app into"
  value       = module.hosting.bucket
}

output "api_function" {
  description = "Name of the API's function"
  value       = module.api.api_function
}

output "trigger_function" {
  description = "Name of the sign-up trigger's function"
  value       = module.api.trigger_function
}

output "user_pool_id" {
  description = "ID of the sign-in user pool"
  value       = module.auth.user_pool_id
}
