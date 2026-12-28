# infra/envs/dev/variables.tf - Inputs for the dev backend behind dev.neon1.tech/1NEON.


variable "domain" {
  type    = string
  default = "neon1.tech"
}


variable "zone_id" {
  description = "Route 53 hosted zone for neon1.tech (owned outside this stack)."
  type        = string
  default     = "Z009089523ACQHD83TGQI"
}


# Dev operators include the dedicated test inbox; participant aliases have no operator role
variable "operator_emails" {
  description = "Comma-separated emails with the neon1 operator role."
  type        = string
  default     = "pradeep@neon1.tech,neon1.test@gmail.com,neon1llc.test@gmail.com"
}



# On now that dev's toll-free number is approved and the sandbox destination is verified; texts still go
# only to the destinations in the SMS allow-list parameter, so an apply never turns dev texting off by accident
variable "texts_live" {
  description = "Enable dev SMS (its toll-free number is approved; the allow-list limits recipients)."
  type        = bool
  default     = true
}

# Dev-only switch for neon1-verify on the site forms
variable "human_check" {
  type    = bool
  default = true
}

variable "expected_account_id" {
  description = "The only AWS account this stack may change. No default, so a plan without it stops."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.expected_account_id))
    error_message = "Use the 12-digit AWS account ID for this environment."
  }
}
