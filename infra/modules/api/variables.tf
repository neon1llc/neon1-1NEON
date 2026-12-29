# infra/modules/api/variables.tf - What each environment passes to the API.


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
variable "turnstile_secret_placeholder" {
  description = "What the Turnstile secret holds until the real one is put in by hand; unset refuses every sign-up."
  type        = string
  default     = "unset"
}

# The permission ceiling on both function roles (neon1-aws-core github/); dev has its own
variable "boundary" {
  type    = string
  default = "neon1-boundary-1neon"
}
variable "records_bucket_arn" { type = string }
# Refuse requests that don't carry CloudFront's secret header. Turn on only once the edge sends it
# (neon1-aws-core site/ or edge-dev/ applied after this stack), or the portal stops answering
variable "origin_lock" {
  type    = bool
  default = false
}
variable "log_retention_days" {
  type    = number
  default = 90
}

variable "seal_totp" {
  description = "Seal authenticator secrets as they are saved. Opening sealed ones is always on, so turn this on only once every version that could still be rolled back to can open them."
  type        = bool
  default     = false
}
