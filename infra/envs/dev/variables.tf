# infra/envs/dev/variables.tf - Inputs for the dev backend behind dev.neon1.tech/1NEON, set in terraform.tfvars.


variable "domain" {
  description = "The apex domain everything hangs off."
  type        = string
}


variable "zone_id" {
  description = "Route 53 hosted zone for neon1.tech (owned outside this stack)."
  type        = string
}


variable "operator_emails" {
  description = "Comma-separated emails with the neon1 operator role."
  type        = string
}


variable "texts_live" {
  description = "Send texts from dev, only to the numbers in the SMS allow-list parameter."
  type        = bool
}


variable "human_check" {
  description = "Use neon1-verify's human check on the site forms."
  type        = bool
}


variable "split_passes" {
  description = "Run the timed passes (charges, reminders) apart from the mail, as a second run each minute. Turn on only once code that reads the event's `pass` is live, and off before any rollback to older code: two runs of that code could charge an invoice while its payment is still being recorded."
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
