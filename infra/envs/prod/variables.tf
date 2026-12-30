# infra/envs/prod/variables.tf - Inputs for production, set in terraform.tfvars. Secrets never appear in either.


variable "domain" {
  description = "The apex domain everything hangs off."
  type        = string
}


variable "zone_id" {
  description = "Route 53 hosted zone for neon1.tech (owned outside this stack)."
  type        = string
}


variable "distribution_id" {
  description = "The neon1.tech CloudFront distribution (owned by neon1-aws-core/site)."
  type        = string
}


variable "operator_emails" {
  description = "Comma-separated emails with the neon1 operator role."
  type        = string
}


variable "alert_email" {
  description = "Where alarm and budget notices go; the address confirms the SNS subscription once."
  type        = string
}


variable "google_client_id" {
  description = "Google OAuth client ID. Empty leaves Google sign-in off."
  type        = string
}


variable "malware_scan" {
  description = "GuardDuty Malware Protection on the documents bucket; uploads are open, so it stays on."
  type        = bool
}


variable "texts_live" {
  description = "Offer text notices in the portal. Off hides texts in the profile and sends nothing."
  type        = bool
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
}


variable "split_passes" {
  description = "Run the timed passes (charges, reminders) apart from the mail, as a second run each minute. Turn on only once code that reads the event's `pass` is live, and off before any rollback to older code: two runs of that code could charge an invoice while its payment is still being recorded."
  type        = bool
}


variable "human_check" {
  description = "Use neon1-verify: the human check on the site forms, and the pass at sign-in. Off calls it from nowhere."
  type        = bool
}
