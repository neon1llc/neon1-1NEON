# infra/modules/auth/main.tf - Cognito user pool (Essentials): email codes and passkeys, Google
# when configured. Invite only. auth.neon1.tech carries Google's round trip and token refreshes.


# Inputs: hostnames, certificate, passkey domain, mail, the trigger, and optional Google
variable "name" {
  description = "Name of the user pool"
  type        = string
}

variable "auth_domain" {
  description = "Host of the sign-in pages"
  type        = string
}

variable "zone_id" {
  description = "ID of the Route 53 zone records are added to"
  type        = string
}

variable "certificate_arn" {
  description = "ARN of the certificate for the sign-in host"
  type        = string
}

variable "public_url" {
  description = "Address people reach the app at"
  type        = string
}

variable "passkey_rp_id" {
  description = "Domain passkeys belong to; changing it breaks every saved passkey"
  type        = string
}

variable "ses_identity_arn" {
  description = "ARN of the mail identity to send from"
  type        = string
}

variable "ses_configuration_set" {
  description = "Mail configuration set that records bounces and complaints"
  type        = string
}

variable "mail_from" {
  description = "From header on the mail this sends"
  type        = string
}

variable "pre_sign_up_arn" {
  description = "ARN of the function that decides who may sign up"
  type        = string
}

variable "machine_auth_arn" {
  description = "Dev only: the machine sign-in function (modules/machine-auth). Empty keeps CUSTOM_AUTH off entirely."
  type        = string
  default     = ""
}

variable "signin_move" {
  description = "Where the move to the sign-in client with a secret stands (infra/README.md). Only renew_only changes anything here: the first client then renews its own sign-ins and starts none."
  type        = string
  default     = "off"
}

variable "google_client_id" {
  description = "Google sign-in client ID; empty leaves Google sign-in out"
  type        = string
  default     = ""
}

variable "google_client_secret_parameter" {
  description = "SSM SecureString name holding the Google OAuth client secret."
  type        = string
  default     = ""
}


# Session tracking is on, so that signing someone out everywhere also ends their sign-in on Cognito's own pages, which otherwise
# goes on for an hour. The AWS provider can't set it yet. Once for each pool:
#   aws cognito-idp set-user-pool-session-configuration --user-pool-id <id> --user-session-tracking ENABLED --token-session MaxPerUser=100
# Essentials tier: free to 10,000 monthly users and required for passwordless and passkeys
resource "aws_cognito_user_pool" "main" {
  name                     = var.name
  user_pool_tier           = "ESSENTIALS"
  deletion_protection      = "ACTIVE"
  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]

  # Email is the username, compared case-insensitively
  username_configuration { case_sensitive = false }

  # An email code or a passkey. Cognito won't take this list without PASSWORD; the API takes no sign-in made with one
  # (routes/auth.ts)
  sign_in_policy { allowed_first_auth_factors = ["EMAIL_OTP", "WEB_AUTHN", "PASSWORD"] }

  # Passkeys belong to neon1.tech, not just the sign-in host
  web_authn_configuration {
    relying_party_id = var.passkey_rp_id
    # A passkey counts as strong sign-in, so the device must check who holds it: face, fingerprint, or PIN
    user_verification = "required"
  }

  # With code-first sign-in Cognito can't require MFA; the API requires strong sign-in for admin actions
  mfa_configuration = "OPTIONAL"
  software_token_mfa_configuration { enabled = true }

  # Invite only: nobody signs themselves up
  admin_create_user_config { allow_admin_create_user_only = true }

  # Only for the throwaway password Cognito makes with each new account, which is never sent
  password_policy {
    minimum_length                   = 12
    require_lowercase                = false
    require_uppercase                = false
    require_numbers                  = false
    require_symbols                  = false
    temporary_password_validity_days = 7
    password_history_size            = 5
  }

  # "Forgot password" is how someone would get a password; there are none to recover, so it is off
  account_recovery_setting {
    recovery_mechanism {
      name     = "admin_only"
      priority = 1
    }
  }

  # Codes and notices go out through our SES domain, not Cognito's capped default mailer
  email_configuration {
    email_sending_account = "DEVELOPER"
    source_arn            = var.ses_identity_arn
    from_email_address    = var.mail_from
    configuration_set     = var.ses_configuration_set
  }

  # One trigger function: refuses first-time Google sign-ins without an invite, and brands code emails
  lambda_config {
    pre_sign_up    = var.pre_sign_up_arn
    custom_message = var.pre_sign_up_arn
    # Dev only: the machine sign-in challenge; null everywhere else
    define_auth_challenge          = var.machine_auth_arn != "" ? var.machine_auth_arn : null
    create_auth_challenge          = var.machine_auth_arn != "" ? var.machine_auth_arn : null
    verify_auth_challenge_response = var.machine_auth_arn != "" ? var.machine_auth_arn : null
  }

  # An email change takes effect only after the new address is verified
  user_attribute_update_settings { attributes_require_verification_before_update = ["email"] }
}


# Google sign-in, only when a client ID is configured; the secret stays in SSM
resource "aws_cognito_identity_provider" "google" {
  count         = var.google_client_id == "" ? 0 : 1
  user_pool_id  = aws_cognito_user_pool.main.id
  provider_name = "Google"
  provider_type = "Google"
  provider_details = {
    client_id        = var.google_client_id
    client_secret    = data.aws_ssm_parameter.google_secret[0].value
    authorize_scopes = "openid email profile"
  }
  attribute_mapping = {
    email          = "email"
    email_verified = "email_verified"
    name           = "name"
  }
}


# Read only when Google sign-in is on
data "aws_ssm_parameter" "google_secret" {
  count = var.google_client_id == "" ? 0 : 1
  name  = var.google_client_secret_parameter
}


# The first sign-in client, public: authorization code + PKCE, exchanged by the API; tokens never reach JavaScript. The one
# after it takes its place in steps (signin_move), and this one then only renews sign-ins it began, for their last 30 days
resource "aws_cognito_user_pool_client" "web" {
  name            = "${var.name}-web"
  user_pool_id    = aws_cognito_user_pool.main.id
  generate_secret = false
  # Code flow only, with the scopes the API needs to read the profile and passkeys
  allowed_oauth_flows_user_pool_client = !local.renew_only
  allowed_oauth_flows                  = local.renew_only ? [] : ["code"]
  allowed_oauth_scopes                 = local.renew_only ? [] : local.scopes
  callback_urls                        = local.renew_only ? [] : ["${var.public_url}/1NEON/api/auth/callback"]
  logout_urls                          = local.renew_only ? [] : ["${var.public_url}/1NEON/"]
  supported_identity_providers         = concat(["COGNITO"], aws_cognito_identity_provider.google[*].provider_name)
  explicit_auth_flows                  = local.renew_only ? ["ALLOW_REFRESH_TOKEN_AUTH"] : local.flows
  prevent_user_existence_errors        = "ENABLED"
  enable_token_revocation              = true
  # Short-lived access and ID tokens; the refresh token keeps people signed in for 30 days
  access_token_validity  = 15
  id_token_validity      = 15
  refresh_token_validity = 30
  token_validity_units {
    access_token  = "minutes"
    id_token      = "minutes"
    refresh_token = "days"
  }
}


locals {
  renew_only = var.signin_move == "renew_only"
  scopes     = ["openid", "email", "profile", "aws.cognito.signin.user.admin"]
  # CUSTOM_AUTH only where the dev machine sign-in is wired in
  flows = concat(["ALLOW_USER_AUTH", "ALLOW_REFRESH_TOKEN_AUTH"], var.machine_auth_arn != "" ? ["ALLOW_CUSTOM_AUTH"] : [])
}


# The second sign-in client, which has a secret that the API holds. Cognito can't give one to a client that began without it, so
# this is a client of its own
resource "aws_cognito_user_pool_client" "signin" {
  name                                 = "${var.name}-signin"
  user_pool_id                         = aws_cognito_user_pool.main.id
  generate_secret                      = true
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = local.scopes
  callback_urls                        = ["${var.public_url}/1NEON/api/auth/callback"]
  logout_urls                          = ["${var.public_url}/1NEON/"]
  # Google alone where it is on. 1NEON's own page does the rest and doesn't go by this
  supported_identity_providers  = var.google_client_id == "" ? ["COGNITO"] : aws_cognito_identity_provider.google[*].provider_name
  explicit_auth_flows           = local.flows
  prevent_user_existence_errors = "ENABLED"
  enable_token_revocation       = true
  access_token_validity         = 15
  id_token_validity             = 15
  refresh_token_validity        = 30
  token_validity_units {
    access_token  = "minutes"
    id_token      = "minutes"
    refresh_token = "days"
  }
  # Replacing it signs out everyone who signed in with it
  lifecycle { prevent_destroy = true }
}


# For the after-report function alone (modules/api): a password sign-in that takes AWS credentials as well, so the ID by itself
# opens nothing
resource "aws_cognito_user_pool_client" "after_report" {
  name                          = "${var.name}-after-report"
  user_pool_id                  = aws_cognito_user_pool.main.id
  generate_secret               = false
  explicit_auth_flows           = ["ALLOW_ADMIN_USER_PASSWORD_AUTH"]
  prevent_user_existence_errors = "ENABLED"
  enable_token_revocation       = true
  # The shortest Cognito takes
  access_token_validity  = 5
  id_token_validity      = 5
  refresh_token_validity = 60
  token_validity_units {
    access_token  = "minutes"
    id_token      = "minutes"
    refresh_token = "minutes"
  }
}


# Managed Login v2 on auth.neon1.tech, using the existing wildcard certificate
resource "aws_cognito_user_pool_domain" "main" {
  domain                = var.auth_domain
  user_pool_id          = aws_cognito_user_pool.main.id
  certificate_arn       = var.certificate_arn
  managed_login_version = 2
}


# Default Managed Login styling for now; neon1 branding is a later pass
resource "aws_cognito_managed_login_branding" "web" {
  user_pool_id                = aws_cognito_user_pool.main.id
  client_id                   = aws_cognito_user_pool_client.web.id
  use_cognito_provided_values = true
}


resource "aws_cognito_managed_login_branding" "signin" {
  user_pool_id                = aws_cognito_user_pool.main.id
  client_id                   = aws_cognito_user_pool_client.signin.id
  use_cognito_provided_values = true
}


# auth.neon1.tech points at Cognito's own CloudFront distribution
resource "aws_route53_record" "auth" {
  for_each = toset(["A", "AAAA"])
  zone_id  = var.zone_id
  name     = var.auth_domain
  type     = each.key
  alias {
    name                   = aws_cognito_user_pool_domain.main.cloudfront_distribution
    zone_id                = aws_cognito_user_pool_domain.main.cloudfront_distribution_zone_id
    evaluate_target_health = false
  }
}


# The API needs these to verify tokens and run the sign-in flow
output "user_pool_id" {
  description = "ID of the sign-in user pool"
  value       = aws_cognito_user_pool.main.id
}

output "user_pool_arn" {
  description = "ARN of the sign-in user pool"
  value       = aws_cognito_user_pool.main.arn
}

output "client_id" {
  description = "ID of the web app's sign-in client"
  value       = aws_cognito_user_pool_client.web.id
}


output "signin_client_id" {
  description = "ID of the sign-in client that has a secret"
  value       = aws_cognito_user_pool_client.signin.id
}

output "signin_client_secret" {
  description = "Its secret, for the API alone"
  value       = aws_cognito_user_pool_client.signin.client_secret
  sensitive   = true
}

output "after_report_client_id" {
  description = "ID of the sign-in client only the after-report function uses"
  value       = aws_cognito_user_pool_client.after_report.id
}


# Let this pool, and only this pool, call the pre sign-up function
resource "aws_lambda_permission" "pre_sign_up" {
  statement_id  = "AllowCognitoPreSignUp"
  action        = "lambda:InvokeFunction"
  function_name = var.pre_sign_up_arn
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = aws_cognito_user_pool.main.arn
}
