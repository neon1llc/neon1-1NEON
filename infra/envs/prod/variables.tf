# infra/envs/prod/variables.tf - Inputs for production. Defaults are the real values; secrets never
# appear here.


# The apex domain everything hangs off
variable "domain" {
  type    = string
  default = "neon1.tech"
}


# Resources owned elsewhere that this stack attaches to
variable "zone_id" {
  description = "Route 53 hosted zone for neon1.tech (owned outside this stack)."
  type        = string
  default     = "Z009089523ACQHD83TGQI"
}


variable "distribution_id" {
  description = "The neon1.tech CloudFront distribution (owned by neon1-aws-core/site)."
  type        = string
  default     = "EKL1R4AOR1VRG"
}


# Who runs the portal; the API reads this, nothing stores it
variable "operator_emails" {
  description = "Comma-separated emails with the neon1 operator role."
  type        = string
  default     = "pradeep@neon1.tech,neon1llc@gmail.com"
}


# Alarm and budget notices; must confirm the SNS subscription once
variable "alert_email" {
  type    = string
  default = "neon1llc@gmail.com"
}


# Optional switches, both off by default
variable "google_client_id" {
  description = "Google OAuth client ID. Empty leaves Google sign-in off."
  type        = string
  default     = ""
}


variable "malware_scan" {
  description = "GuardDuty Malware Protection on the documents bucket; uploads are open, so it stays on."
  type        = bool
  default     = true
}


# On (Pradeep, 2026-11-09). Carriers deliver only once the toll-free registration is approved; turning
# it off again hides texts in the profile and sends nothing
variable "texts_live" {
  description = "Offer text notices in the portal. Off until consent and STOP handling are fixed and tested."
  type        = bool
  default     = false
}

variable "expected_account_id" {
  description = "The only AWS account this stack may change. No default, so a plan without it stops."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.expected_account_id))
    error_message = "Use the 12-digit AWS account ID for this environment."
  }
}

# neon1-bright's production stack must be applied first: it publishes /bright/prod/client_id, and this plan fails without it
variable "bright" {
  description = "Name bright in the code emails its own sign-in asks for."
  type        = bool
  default     = true
}


variable "split_passes" {
  description = "Run the timed passes (charges, reminders) apart from the mail, as a second run each minute. Turn on only once code that reads the event's `pass` is live, and off before any rollback to older code: two runs of that code could charge an invoice while its payment is still being recorded."
  type        = bool
  default     = false
}
