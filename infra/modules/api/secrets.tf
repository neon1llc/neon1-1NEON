# infra/modules/api/secrets.tf - Keys kept in Parameter Store, the secret CloudFront sends, the key authenticator
# secrets are sealed with, and the key held numbers are stored under.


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
# by hand
resource "aws_ssm_parameter" "turnstile_secret" {
  name        = "/1neon/${var.env}/turnstile/secret-key"
  description = "Cloudflare Turnstile secret key for the 1NEON sign-up form"
  type        = "SecureString"
  value       = var.turnstile_secret_placeholder
  lifecycle { ignore_changes = [value] }
}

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
  # With read_secrets on, the API can't start without it
  lifecycle { prevent_destroy = true }
}

# Seals the refresh tokens kept for signing a device out, signs the cookie between sign-in steps, and keys the counters
# that name an address. Made and written without passing through state. The API uses it only with read_secrets on. To
# replace it, raise session_key_version: people stay signed in, a sign-in under way starts again, the forms' and
# sign-in's counts start again, and a device signed in before the change is still signed out of 1NEON but can't be
# revoked at Cognito until it signs in again
ephemeral "random_password" "session_key" {
  length  = 48
  special = false
}

resource "aws_ssm_parameter" "session_key" {
  name             = "/1neon/${var.env}/session_key"
  description      = "Key for 1NEON's stored refresh tokens, sign-in step cookie, and address counters"
  type             = "SecureString"
  value_wo         = ephemeral.random_password.session_key.result
  value_wo_version = var.session_key_version
  # With read_secrets on, the API can't start without it
  lifecycle { prevent_destroy = true }
}

# What the second sign-in client proves itself with at Cognito (modules/auth). Cognito makes it, so it is in Terraform's state too
resource "aws_ssm_parameter" "signin_client_secret" {
  name        = "/1neon/${var.env}/signin_client_secret"
  description = "Secret of 1NEON's sign-in client at Cognito"
  type        = "SecureString"
  value       = var.signin_client_secret
  # Once new sign-ins use it, the API can't start without it
  lifecycle { prevent_destroy = true }
}

# Keys the identifier a deleted account's number is held as for 30 days. Replacing it frees current holds
resource "random_password" "phone_hold" {
  length  = 48
  special = false
}

resource "aws_ssm_parameter" "phone_hold" {
  name        = "/1neon/${var.env}/phone_hold_key"
  description = "Key a deleted account's held number is stored under"
  type        = "SecureString"
  value       = random_password.phone_hold.result
  # With read_secrets on, the API can't start without it
  lifecycle { prevent_destroy = true }
}

# Seals authenticator app secrets in the table (apps/api/src/lib/vault.ts). Made once and written without passing
# through Terraform state. Losing or replacing it breaks every authenticator already sealed: a plan that would destroy it is refused, and
# value_wo_version must never go up, since that writes a new key in place
ephemeral "random_password" "totp_key" {
  length  = 48
  special = false
}

resource "aws_ssm_parameter" "totp_key" {
  name             = "/1neon/${var.env}/totp_key"
  description      = "Key that seals 1NEON authenticator app secrets. Never replace: those already sealed would stop opening"
  type             = "SecureString"
  value_wo         = ephemeral.random_password.totp_key.result
  value_wo_version = 1
  lifecycle { prevent_destroy = true }
}
