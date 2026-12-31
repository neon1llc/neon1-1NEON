# infra/modules/api/main.tf - The API: one Lambda behind an HTTP API, reached through CloudFront at
# /1NEON/api/*. Terraform creates the functions with a placeholder; the deploy workflow ships the
# real code.


# Account and region, for ARNs that can't come from another resource
data "aws_region" "current" {}
# The account ID, for ARNs built from names
data "aws_caller_identity" "current" {}

# Where the private rules for counting requests are kept
locals {
  request_signs_param = "/1neon/${var.env}/request_signs"
}
