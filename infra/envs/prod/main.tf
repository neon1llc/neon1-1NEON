# infra/envs/prod/main.tf - 1NEON production: neon1.tech/1NEON. The edge (CloudFront behaviors and
# functions) lives in neon1-aws-core/site and reads the SSM parameters published at the
# bottom of this file.


# The account ID, for ARNs built from names
data "aws_caller_identity" "current" {}


# One name prefix and the public, sign-in, and mail hostnames
locals {
  name        = "1neon-prod"
  public_url  = "https://${var.domain}"
  auth_domain = "auth.${var.domain}"
  # The move to the sign-in client with a secret: off, old, new, then renew_only, one apply each (infra/README.md)
  signin_move = "off"
  mail_domain = "notify.${var.domain}"
}


# The live neon1.tech distribution; its ARN scopes the app bucket policy
data "aws_cloudfront_distribution" "site" {
  id = var.distribution_id
}


# The existing apex + wildcard certificate covers auth.neon1.tech
data "aws_acm_certificate" "site" {
  domain      = var.domain
  statuses    = ["ISSUED"]
  most_recent = true
}


# The SPA's bucket, read by the distribution through OAC
module "hosting" {
  source           = "../../modules/hosting"
  name             = "neon1-1neon-app-prod"
  distribution_arn = data.aws_cloudfront_distribution.site.arn
}


# The single DynamoDB table
module "data" {
  source = "../../modules/data"
  name   = local.name
}


# Client documents, one folder per organization
module "storage" {
  source         = "../../modules/storage"
  name           = "neon1-1neon-docs-prod"
  allowed_origin = local.public_url
  malware_scan   = var.malware_scan
}


# Locked copies of signed and billing records (Object Lock, seven years)
module "records" {
  source = "../../modules/records"
  name   = "neon1-1neon-records-prod"
}


# The audit trail's second copy, where the API can't reach it: locked 90 days, gone after a year
module "audit_copy" {
  source        = "../../modules/audit-copy"
  name          = local.name
  bucket        = "neon1-1neon-audit-prod"
  stream_arn    = module.data.stream_arn
  boundary      = "neon1-boundary-1neon"
  alarm_actions = [module.observability.topic_arn]
}


# SES sending from notify.neon1.tech
module "mail" {
  source  = "../../modules/mail"
  name    = local.name
  domain  = local.mail_domain
  zone_id = var.zone_id
}


# bright's sign-in client on this pool (neon1-bright infra/envs/prod, applied after this stack), so that a code email
# asked for at bright names bright and links to it
data "aws_ssm_parameter" "bright_client_id" {
  count = var.bright ? 1 : 0
  name  = "/bright/prod/client_id"
}


# The API and the Cognito trigger, wired to everything above
module "api" {
  source                = "../../modules/api"
  name                  = local.name
  env                   = "prod"
  table_arn             = module.data.arn
  table_name            = module.data.name
  docs_bucket           = module.storage.bucket
  malware_scan          = var.malware_scan
  docs_bucket_arn       = module.storage.bucket_arn
  records_bucket        = module.records.bucket
  records_bucket_arn    = module.records.bucket_arn
  split_passes          = var.split_passes
  public_url            = local.public_url
  auth_domain           = local.auth_domain
  mail_from             = module.mail.from
  ses_identity_arn      = module.mail.identity_arn
  ses_configuration_set = module.mail.configuration_set
  operator_emails       = var.operator_emails
  user_pool_id          = module.auth.user_pool_id
  user_pool_arn         = module.auth.user_pool_arn
  client_id             = module.auth.client_id
  signin_client_id      = module.auth.signin_client_id
  signin_client_secret  = module.auth.signin_client_secret
  signin_move           = local.signin_move
  bright_client_id      = var.bright ? data.aws_ssm_parameter.bright_client_id[0].value : ""
  # No sender, and so no permission to send, while texts are off
  sms_number_arn        = var.texts_live ? module.sms.number_arn : ""
  sms_number            = module.sms.number
  sms_inbound_topic_arn = var.texts_live ? module.sms.inbound_topic_arn : ""
  texts_live            = var.texts_live
  # neon1's own alerts and their phone push go through the neon1-notify service, which holds the Pushover keys
  notify_function_arn = "arn:aws:lambda:us-east-1:${data.aws_caller_identity.current.account_id}:function:neon1-notify-prod"
  # The sign-in client the after-report function cleans a reported account with
  after_report_client_id = module.auth.after_report_client_id
  # bright, told when an account is signed out everywhere or reported
  bright_function_arn = var.bright ? "arn:aws:lambda:us-east-1:${data.aws_caller_identity.current.account_id}:function:bright-prod-api" : ""
  # neon1-verify: told to pass a browser that just signed in, and the site forms' human check. One switch for both, so
  # turning it off leaves no call to verify behind
  verify_function_arn = var.human_check ? "arn:aws:lambda:us-east-1:${data.aws_caller_identity.current.account_id}:function:neon1-verify-prod" : ""
  human_check         = var.human_check
  # Project messages carry a Reply-To on neon1-notify's reply domain, signed with its secret
  reply_domain           = "r.neon1.tech"
  reply_secret_parameter = "/neon1-notify/prod/reply_secret"
  # Prospect sign-up with Cloudflare's invisible Turnstile; the secret is in SSM, put in by hand
  signup             = true
  turnstile_site_key = "0x4AAAAAAGCHPE2pRvBUzJiO"
  # On since v0.16.1: neon1.tech sends the secret (neon1-aws-core v0.11.0), so anything else is refused
  origin_lock = true
  # Who may not sign up (neon1-aws-core signup-guard-prod), managed in admin
  guard_table_name = "neon1-signup-guard-prod"
  guard_table_arn  = "arn:aws:dynamodb:us-east-1:${data.aws_caller_identity.current.account_id}:table/neon1-signup-guard-prod"
  # The API reads its own secrets as it starts. Turn this off and apply before any code older than v0.35.0 (infra/README.md)
  read_secrets = true
  # True once a deploy has shipped real code to the worker
  worker = true
}


# Text messages: the toll-free number and its opt-out list. Both were made before Terraform could
# record them (a new toll-free number waits on its registration, which Terraform's create can't), so
# they're adopted by ID
import {
  to = module.sms.aws_pinpointsmsvoicev2_opt_out_list.main
  id = "1neon-prod"
}
import {
  to = module.sms.aws_pinpointsmsvoicev2_phone_number.notify
  id = "phone-a146035facd5411888e8b680bcc4f08d"
}
# The texting number, adopted by the import above rather than created
module "sms" {
  source = "../../modules/sms"
  name   = local.name
  # Stays on with texts off: AWS refuses to turn it off on this number, and STOP and HELP keep working
  two_way_enabled = true
}


# Cognito: invite-only sign-in on auth.neon1.tech
module "auth" {
  source          = "../../modules/auth"
  name            = local.name
  auth_domain     = local.auth_domain
  zone_id         = var.zone_id
  certificate_arn = data.aws_acm_certificate.site.arn
  public_url      = local.public_url
  # Passkeys bound to neon1.tech work on every subdomain, so a later move off auth.neon1.tech keeps them
  passkey_rp_id                  = var.domain
  ses_identity_arn               = module.mail.identity_arn
  ses_configuration_set          = module.mail.configuration_set
  mail_from                      = module.mail.from_security
  pre_sign_up_arn                = module.api.trigger_arn
  google_client_id               = var.google_client_id
  google_client_secret_parameter = "/1neon/prod/google_client_secret"
  signin_move                    = local.signin_move
}


# Alarms to email, and the monthly budget
module "observability" {
  source           = "../../modules/observability"
  name             = local.name
  env              = "prod"
  alert_email      = var.alert_email
  api_function     = module.api.api_function
  worker_function  = module.api.worker_function
  erased_function  = module.api.erased_function
  trigger_function = module.api.trigger_function
  report_function  = module.api.after_report_function
  api_id           = split(".", module.api.api_domain)[0]
  table_name       = module.data.name
}


# --- Values the edge stack reads (no remote-state coupling) ---


# Plain strings under /1neon/prod/, read by neon1-aws-core/site
resource "aws_ssm_parameter" "edge" {
  for_each = {
    app_bucket_domain = module.hosting.bucket_domain
    api_domain        = module.api.api_domain
  }
  name  = "/1neon/prod/${each.key}"
  type  = "String"
  value = each.value
}
