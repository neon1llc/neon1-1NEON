# infra/modules/api/main.tf - The API: one Lambda behind an HTTP API, reached through CloudFront at
# /1NEON/api/*. Terraform creates the functions with a placeholder; the deploy workflow ships the
# real code.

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
