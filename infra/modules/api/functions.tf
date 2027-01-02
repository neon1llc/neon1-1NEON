# infra/modules/api/functions.tf - The API, pre sign-up, and after-report functions, their logs, and the texts that reach the API.


# Placeholders until the first deploy. The trigger lets only our own invites through
data "archive_file" "api_placeholder" {
  type                    = "zip"
  output_path             = "${path.module}/.placeholder-api.zip"
  source_content_filename = "index.mjs"
  source_content          = "export const handler = async () => ({ statusCode: 503, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'starting', message: '1NEON is starting. Try again in a minute.' }) });\n"
}

# Admits only AdminCreateUser, so nobody self-registers before real code ships
data "archive_file" "trigger_placeholder" {
  type                    = "zip"
  output_path             = "${path.module}/.placeholder-trigger.zip"
  source_content_filename = "index.mjs"
  source_content          = "export const handler = async (e) => { if (e.triggerSource === 'PreSignUp_AdminCreateUser') return e; throw new Error('Not invited'); };\n"
}

# Fails until real code ships, so a report says it didn't go through instead of passing over this step
data "archive_file" "after_report_placeholder" {
  type                    = "zip"
  output_path             = "${path.module}/.placeholder-after-report.zip"
  source_content_filename = "index.mjs"
  source_content          = "export const handler = async () => { throw new Error('Not shipped yet'); };\n"
}

# Log groups are declared so retention is set; the default keeps logs forever
resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${var.name}-api"
  retention_in_days = var.log_retention_days
}

# The worker's, kept as long as the API's
resource "aws_cloudwatch_log_group" "worker" {
  name              = "/aws/lambda/${var.name}-worker"
  retention_in_days = var.log_retention_days
}

# The one bright asks, kept as long as the API's
resource "aws_cloudwatch_log_group" "erased" {
  name              = "/aws/lambda/${var.name}-erased"
  retention_in_days = var.log_retention_days
}

# The trigger's logs, kept as long as the API's
resource "aws_cloudwatch_log_group" "trigger" {
  name              = "/aws/lambda/${var.name}-auth-trigger"
  retention_in_days = var.log_retention_days
}

# Everything config.ts reads, the same for each function that runs the API's code; connection reuse keeps SDK calls fast between invocations
locals {
  api_environment = merge({
    APP_ENV             = var.env
    TABLE_NAME          = var.table_name
    DOCS_BUCKET         = var.docs_bucket
    MALWARE_SCAN        = var.malware_scan ? "on" : "off"
    USER_POOL_ID        = var.user_pool_id
    USER_POOL_CLIENT_ID = var.client_id
    AUTH_DOMAIN         = var.auth_domain
    PUBLIC_URL          = var.public_url
    MAIL_FROM           = var.mail_from
    # Bug reports go to the bugs@ alias on neon1's Workspace (the API falls back to hello@ when unset)
    BUG_TO = "bugs@neon1.tech"
    # Feedback goes to the feedback@ alias (the API falls back to hello@ when unset)
    FEEDBACK_TO                         = "feedback@neon1.tech"
    SES_CONFIGURATION_SET               = var.ses_configuration_set
    SMS_FROM                            = var.texts_live ? var.sms_number_arn : ""
    OPERATOR_EMAILS                     = var.operator_emails
    TRIN_MODEL                          = var.trin_model
    TRIN_EMBED                          = var.trin_embed
    TRIN_MONTHLY_USD                    = tostring(var.trin_monthly_usd)
    SIGNUP_GUARD_TABLE                  = var.guard_table_name
    RECORDS_BUCKET                      = var.records_bucket
    STRIPE_KEY_PARAM                    = aws_ssm_parameter.stripe_key.name
    STRIPE_WEBHOOK_PARAM                = aws_ssm_parameter.stripe_webhook.name
    SIGNUP                              = var.signup ? "on" : "off"
    TURNSTILE_SITE_KEY                  = var.turnstile_site_key
    TURNSTILE_SECRET_PARAM              = aws_ssm_parameter.turnstile_secret.name
    NOTIFY_FUNCTION                     = var.notify_function_arn
    VERIFY_FUNCTION                     = var.verify_function_arn
    AFTER_REPORT_FUNCTION               = aws_lambda_function.after_report.arn
    BRIGHT_FUNCTION                     = coalesce(var.bright_function_arn, "none")
    HUMAN_CHECK                         = var.human_check ? "1" : ""
    WORKER_FUNCTION                     = var.worker ? "${var.name}-worker" : ""
    PUSHOVER_TOKEN_PARAM                = var.pushover_token_parameter
    PUSHOVER_USER_PARAM                 = var.pushover_user_parameter
    REPLY_DOMAIN                        = var.reply_domain
    REPLY_SECRET_PARAM                  = var.reply_secret_parameter
    TOTP_KEY_PARAM                      = aws_ssm_parameter.totp_key.name
    REQUEST_SIGNS_PARAM                 = local.request_signs_param
    TOTP_SEAL                           = var.seal_totp ? "on" : "off"
    ORIGIN_LOCK                         = var.origin_lock ? "on" : "off"
    NODE_OPTIONS                        = "--enable-source-maps"
    AWS_NODEJS_CONNECTION_REUSE_ENABLED = "1"
    }, var.texts_live ? {
    SMS_NUMBER          = var.sms_number
    SMS_ALLOWLIST_PARAM = var.sms_allowlist_parameter
    } : {}, var.read_secrets ? {
    ORIGIN_SECRET_PARAM = aws_ssm_parameter.origin_secret.name
    # Not read by the code: a new version changes the settings, so every running copy restarts and learns the new secret
    ORIGIN_SECRET_VERSION = tostring(aws_ssm_parameter.origin_secret.version)
    SESSION_KEY_PARAM     = aws_ssm_parameter.session_key.name
    SESSION_KEY_VERSION   = tostring(var.session_key_version)
    PHONE_HOLD_KEY_PARAM  = aws_ssm_parameter.phone_hold.name
    } : {
    ORIGIN_SECRET  = random_password.origin_secret.result
    PHONE_HOLD_KEY = random_password.phone_hold.result
    }, var.signin_move == "off" ? {} : {
    SIGNIN_CLIENT       = var.signin_move == "old" ? "old" : "new"
    SIGNIN_CLIENT_ID    = var.signin_client_id
    SIGNIN_SECRET_PARAM = aws_ssm_parameter.signin_client_secret.name
  })
}

# 1 GB arm64: faster cold starts for pennies at this traffic
resource "aws_lambda_function" "api" {
  function_name = "${var.name}-api"
  role          = aws_iam_role.api.arn
  runtime       = "nodejs24.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  memory_size   = 1024
  # Room for a Neo question (24 seconds at most) inside the HTTP API's 30-second ceiling
  timeout  = 28
  filename = data.archive_file.api_placeholder.output_path
  # -1 reserves nothing
  reserved_concurrent_executions = coalesce(var.reserved_concurrency.api, -1)

  environment {
    variables = local.api_environment
  }

  # JSON logs into the declared group, so retention applies
  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.api.name
  }

  # Code ships through the deploy workflow, not Terraform
  lifecycle { ignore_changes = [filename, source_code_hash] }

  # It may read its secrets before it is told to
  depends_on = [aws_iam_role_policy.api]
}

# The API's code again, with time for a reset or its undo (apps/api/src/lib/jobs.ts). No gateway and no schedule reach it
resource "aws_lambda_function" "worker" {
  function_name = "${var.name}-worker"
  role          = aws_iam_role.api.arn
  runtime       = aws_lambda_function.api.runtime
  architectures = aws_lambda_function.api.architectures
  handler       = aws_lambda_function.api.handler
  memory_size   = aws_lambda_function.api.memory_size
  timeout       = 900
  filename      = data.archive_file.api_placeholder.output_path

  reserved_concurrent_executions = coalesce(var.reserved_concurrency.worker, -1)

  environment {
    variables = local.api_environment
  }

  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.worker.name
  }

  lifecycle { ignore_changes = [filename, source_code_hash] }
  depends_on = [aws_iam_role_policy.api]
}

# A job runs once: a failed one is asked for again by a person, and one that waited too long is dropped
resource "aws_lambda_function_event_invoke_config" "worker" {
  function_name                = aws_lambda_function.worker.function_name
  maximum_retry_attempts       = 0
  maximum_event_age_in_seconds = 60
}

# The API's code once more, behind a handler of its own that takes one event: bright has erased a person's data
# (apps/api/src/lib/bright-erased.ts). bright's role may invoke this function and not the API
resource "aws_lambda_function" "erased" {
  function_name = "${var.name}-erased"
  role          = aws_iam_role.api.arn
  runtime       = aws_lambda_function.api.runtime
  architectures = aws_lambda_function.api.architectures
  handler       = "index.erased"
  memory_size   = aws_lambda_function.api.memory_size
  timeout       = 60
  filename      = data.archive_file.api_placeholder.output_path

  environment {
    variables = local.api_environment
  }

  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.erased.name
  }

  lifecycle { ignore_changes = [filename, source_code_hash] }
  depends_on = [aws_iam_role_policy.api]
}

# bright waits for the answer and asks again the next night itself
resource "aws_lambda_function_event_invoke_config" "erased" {
  function_name          = aws_lambda_function.erased.function_name
  maximum_retry_attempts = 0
}

# Inbound SMS replies invoke the API through a private SNS subscription
resource "aws_lambda_permission" "sms_inbound" {
  count         = var.texts_live ? 1 : 0
  statement_id  = "AllowInboundSms"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "sns.amazonaws.com"
  source_arn    = var.sms_inbound_topic_arn
}

# Replies to texts reach the API only while texts are live
resource "aws_sns_topic_subscription" "sms_inbound" {
  count      = var.texts_live ? 1 : 0
  topic_arn  = var.sms_inbound_topic_arn
  protocol   = "lambda"
  endpoint   = aws_lambda_function.api.arn
  depends_on = [aws_lambda_permission.sms_inbound]
}

# Cognito waits on this during sign-up, so keep it small and quick
resource "aws_lambda_function" "trigger" {
  function_name = "${var.name}-auth-trigger"
  role          = aws_iam_role.trigger.arn
  runtime       = "nodejs24.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  memory_size   = 512
  timeout       = 5
  filename      = data.archive_file.trigger_placeholder.output_path

  reserved_concurrent_executions = coalesce(var.reserved_concurrency.trigger, -1)

  environment {
    variables = { TABLE_NAME = var.table_name, PUBLIC_URL = var.public_url, GATE_CLIENT_ID = var.gate_client_id, BRIGHT_CLIENT_ID = var.bright_client_id }
  }

  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.trigger.name
  }

  lifecycle { ignore_changes = [filename, source_code_hash] }
}

# The after-report function's logs, kept as long as the API's
resource "aws_cloudwatch_log_group" "after_report" {
  name              = "/aws/lambda/${var.name}-after-report"
  retention_in_days = var.log_retention_days
}

# After "This wasn't me", it takes the passkeys and passwords added to the account at Cognito (handlers/after-report.ts). Only
# the API calls it, and only it may set a password or sign in as someone
resource "aws_lambda_function" "after_report" {
  function_name = "${var.name}-after-report"
  role          = aws_iam_role.after_report.arn
  runtime       = "nodejs24.x"
  architectures = ["arm64"]
  handler       = "index.handler"
  memory_size   = 512
  # As long as the API waits for it (after-report.ts)
  timeout  = 13
  filename = data.archive_file.after_report_placeholder.output_path

  environment {
    variables = { USER_POOL_ID = var.user_pool_id, CLIENT_ID = var.after_report_client_id, NODE_OPTIONS = "--enable-source-maps" }
  }

  logging_config {
    log_format = "JSON"
    log_group  = aws_cloudwatch_log_group.after_report.name
  }

  lifecycle { ignore_changes = [filename, source_code_hash] }
}
