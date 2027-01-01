# infra/modules/api/variables.tf - What each environment passes to the API.


# Inputs: names, the table, the documents bucket, mail, and the user pool
variable "name" {
  description = "Prefix for the names made here"
  type        = string
}

variable "env" {
  description = "Environment this copy serves, such as dev or prod"
  type        = string
}

variable "table_arn" {
  description = "ARN of the app's table"
  type        = string
}

variable "table_name" {
  description = "Name of the app's table"
  type        = string
}

variable "docs_bucket_arn" {
  description = "ARN of the client documents bucket"
  type        = string
}

variable "docs_bucket" {
  description = "Name of the client documents bucket"
  type        = string
}

# Whether the documents bucket is scanned; on unless an environment says otherwise, so a forgotten
# argument can't switch scanning off. Must match the storage module's setting
variable "malware_scan" {
  description = "Whether uploaded documents are scanned for malware"
  type        = bool
  default     = true
}

variable "split_passes" {
  description = "Run the timed passes (charges, reminders) apart from the mail, as a second run each minute. Turn on only once code that reads the event's `pass` is live, and off before any rollback to older code: two runs of that code could charge an invoice while its payment is still being recorded."
  type        = bool
  default     = false
}

variable "worker" {
  description = "Hand resets and their undo to the worker function. Turn on only once a deploy has shipped the API's code to it: Terraform creates it with a placeholder that does no work. Off, the API does them inside the request."
  type        = bool
  default     = false
}

variable "public_url" {
  description = "Address people reach the app at"
  type        = string
}

# The app client of a private site's sign-in gate on this pool, whose code emails link back to it (dev only)
variable "gate_client_id" {
  description = "App client of a private site's sign-in gate; dev only"
  type        = string
  default     = ""
}

# Bright's app client on this pool (neon1-bright infra/envs/<env>), whose code emails name Bright and link to it
variable "bright_client_id" {
  description = "bright's app client on this user pool; empty when it has none"
  type        = string
  default     = ""
}

variable "auth_domain" {
  description = "Host of the sign-in pages"
  type        = string
}

variable "mail_from" {
  description = "From header on the mail this sends"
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

variable "operator_emails" {
  description = "Addresses that sign in as neon1 staff"
  type        = string
}

variable "user_pool_id" {
  description = "ID of the sign-in user pool"
  type        = string
}

variable "user_pool_arn" {
  description = "ARN of the sign-in user pool"
  type        = string
}

variable "client_id" {
  description = "ID of the web app's sign-in client"
  type        = string
}

# The toll-free number texts come from (its ARN)
variable "sms_number_arn" {
  description = "ARN of the number texts are sent from"
  type        = string
}

variable "sms_number" {
  description = "Number texts are sent from"
  type        = string
}

variable "sms_inbound_topic_arn" {
  description = "Topic that receives replies to texts"
  type        = string
}

variable "sms_allowlist_parameter" {
  description = "SSM name of the only number that may be texted; empty means no such limit"
  type        = string
  default     = ""
}

# Whether the API offers texts. Off until the number's toll-free registration is approved, so the
# profile says texts aren't available instead of sending codes carriers will drop
variable "texts_live" {
  description = "Whether texts are sent"
  type        = bool
  default     = false
}

# The shared AI credit ledger (neon1-credits-<stage>, one table across 1NEON and admin). Empty keeps Trin on its
# own monthly ceilings above; set, they draw on each account's free allowance and paid credit instead
variable "guard_table_name" {
  description = "The shared table of who may not sign up; empty leaves the bundled list only"
  type        = string
  default     = ""
}

variable "guard_table_arn" {
  description = "ARN of the table of who may not sign up; empty gives no access"
  type        = string
  default     = ""
}

variable "credits_table_arn" {
  description = "ARN of the shared AI credit ledger; empty gives no access"
  type        = string
  default     = ""
}

variable "credits_table_name" {
  description = "Name of the shared AI credit ledger; empty keeps Trin on its own monthly limits"
  type        = string
  default     = ""
}

# Each account's free AI credit a month and all accounts' free credit together, in millionths of a dollar
variable "ai_free_monthly_micro" {
  description = "Free AI credit for each account a month, in millionths of a dollar"
  type        = number
  default     = 750000
}

variable "ai_free_pool_micro" {
  description = "Free AI credit for all accounts together a month, in millionths of a dollar"
  type        = number
  default     = 15000000
}

# Trin, the project assistant: its answering model (a model or inference profile ID, such as qwen.qwen3-next-80b-a3b) and
# the embedding model it searches an organization's own work with. Empty keeps Trin off
variable "trin_model" {
  description = "Model Trin answers with; empty keeps Trin off"
  type        = string
  default     = ""
}

variable "trin_embed" {
  description = "Model Trin searches an organization's work with"
  type        = string
  default     = "amazon.titan-embed-text-v2:0"
}

# The month's ceiling for Trin's estimated model spend, in dollars
variable "trin_monthly_usd" {
  description = "Most Trin may spend on models a month, in estimated dollars"
  type        = number
  default     = 5
}

# neon1's Pushover app token and user key (SecureStrings kept outside this stack, in /neon1-notify/<env>/), which
# the API reads at cold start to push chat alerts to neon1's phone. Empty keeps chat alerts to email only
# neon1's alert service function (neon1-notify). When set, alerts to neon1 go through it and this role may invoke it
variable "notify_function_arn" {
  description = "ARN of neon1-notify's function; empty sends no alerts through it"
  type        = string
  default     = ""
}

# neon1-verify. Set, a sign-in passes the browser and this role may invoke that one function
variable "verify_function_arn" {
  description = "ARN of neon1-verify's function; empty skips its check at sign-in"
  type        = string
  default     = ""
}

# Whether the site's public forms use neon1-verify's human check and email code
variable "human_check" {
  description = "Whether public forms use neon1-verify's human check and email code"
  type        = bool
  default     = false
}

# Reply-by-email for project messages: neon1-notify's reply domain and the SSM SecureString holding its signing
# secret, which the API uses to sign each person's Reply-To. Empty leaves those emails without one
variable "reply_domain" {
  description = "Domain that receives replies to project mail; empty turns replies off"
  type        = string
  default     = ""
}

variable "reply_secret_parameter" {
  description = "SSM name of the secret that signs Reply-To addresses"
  type        = string
  default     = ""
}

variable "pushover_token_parameter" {
  description = "SSM name of the Pushover app token; empty keeps alerts to email"
  type        = string
  default     = ""
}

variable "pushover_user_parameter" {
  description = "SSM name of the Pushover user key; empty keeps alerts to email"
  type        = string
  default     = ""
}

# Where locked copies of signed and billing records go
variable "records_bucket" {
  description = "Bucket for locked copies of signed and billing records"
  type        = string
}

# Prospect sign-up (apps/api/src/routes/signup.ts): off unless turned on here, and shut anyway until the
# Turnstile secret below holds a real value
variable "signup" {
  description = "Whether prospects can sign up"
  type        = bool
  default     = false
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
  description = "Permission ceiling for the roles made here"
  type        = string
  default     = "neon1-boundary-1neon"
}

variable "records_bucket_arn" {
  description = "ARN of the locked records bucket"
  type        = string
}

# Refuse requests that don't carry CloudFront's secret header. Turn on only once the edge sends it
# (neon1-aws-core site/ or edge-dev/ applied after this stack), or the portal stops answering
variable "origin_lock" {
  description = "Whether requests without CloudFront's secret header are refused"
  type        = bool
  default     = false
}

variable "log_retention_days" {
  description = "Days logs are kept"
  type        = number
  default     = 90
}

variable "read_secrets" {
  description = "Give the API its secrets' names to read, instead of the secrets. Turn this on only once every version that could still be rolled back to reads them."
  type        = bool
  default     = false
}

variable "session_key_version" {
  description = "Raise by one to replace the session key."
  type        = number
  default     = 1
}

variable "seal_totp" {
  description = "Seal authenticator secrets as they are saved. Opening sealed ones is always on, so turn this on only once every version that could still be rolled back to can open them."
  type        = bool
  default     = false
}

# A function's reservation is both its guaranteed share of the account's concurrent runs and its ceiling
variable "reserved_concurrency" {
  description = "Concurrent runs reserved for the sign-in trigger, the API, and the worker; unset reserves none. Read the account's limit first (aws lambda get-account-settings): AWS keeps 100 unreserved, and every reservation in the account counts, so nothing can be reserved at a limit of 100 or less. At a limit of 1000, try trigger 20 (its guaranteed share), api 200 (a ceiling), and worker 5 (a small ceiling)."
  type = object({
    trigger = optional(number)
    api     = optional(number)
    worker  = optional(number)
  })
  default  = {}
  nullable = false
}
