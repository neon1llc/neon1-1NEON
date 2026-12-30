# infra/modules/machine-auth/main.tf - Dev-only machine sign-in: a Cognito custom challenge that automation
# answers with the key in SSM (index.mjs). Only envs/dev uses this module; production pools never get the
# triggers, and their clients never allow CUSTOM_AUTH. The key is set by hand, never in Terraform state.


variable "name" {
  description = "Name of the function and its role"
  type        = string
}

variable "boundary" {
  description = "Permission ceiling for the roles made here"
  type        = string
}

variable "log_retention_days" {
  description = "Days logs are kept"
  type        = number
  default     = 30
}

variable "pool_arns" {
  description = "The only pools allowed to call this function."
  type        = list(string)
}

variable "key_param" {
  description = "SSM SecureString holding the machine key (at least 32 characters)."
  type        = string
}

variable "test_identities" {
  description = "Inboxes whose plus-aliases are test identities; nobody else can sign in this way."
  type        = list(string)
}


# The account ID, for the boundary and parameter ARNs
data "aws_caller_identity" "current" {}


# The function's own source; the AWS SDK comes with the runtime
data "archive_file" "fn" {
  type        = "zip"
  output_path = "${path.module}/.machine-auth.zip"
  source_file = "${path.module}/index.mjs"
}


# Only Lambda may assume the function's role
data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}


# Logs and the one key; the ceiling is the stack's boundary
resource "aws_iam_role" "fn" {
  name                 = "${var.name}-machine-auth"
  assume_role_policy   = data.aws_iam_policy_document.trust.json
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# Write its own logs and read the one signing key parameter
data "aws_iam_policy_document" "fn" {
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.fn.arn}:*"]
  }
  statement {
    actions   = ["ssm:GetParameters"]
    resources = ["arn:aws:ssm:us-east-1:${data.aws_caller_identity.current.account_id}:parameter${var.key_param}"]
  }
}

resource "aws_iam_role_policy" "fn" {
  role   = aws_iam_role.fn.id
  policy = data.aws_iam_policy_document.fn.json
}

# Its log group, made here so retention is set
resource "aws_cloudwatch_log_group" "fn" {
  name              = "/aws/lambda/${var.name}-machine-auth"
  retention_in_days = var.log_retention_days
}


# The trigger function; a sign-in step waits on it, so it gets a short timeout
resource "aws_lambda_function" "fn" {
  function_name    = "${var.name}-machine-auth"
  role             = aws_iam_role.fn.arn
  runtime          = "nodejs24.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 5
  filename         = data.archive_file.fn.output_path
  source_code_hash = data.archive_file.fn.output_base64sha256

  environment {
    variables = {
      KEY_PARAM       = var.key_param
      TEST_IDENTITIES = join(",", var.test_identities)
    }
  }
  depends_on = [aws_cloudwatch_log_group.fn]
}


# Each listed pool may call it
resource "aws_lambda_permission" "pool" {
  count         = length(var.pool_arns)
  statement_id  = "AllowCognito${count.index}"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.fn.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.pool_arns[count.index]
}


output "arn" {
  description = "ARN of the function"
  value       = aws_lambda_function.fn.arn
}
