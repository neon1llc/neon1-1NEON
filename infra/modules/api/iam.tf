# infra/modules/api/iam.tf - One role for each function, each with only what that function does.


# Only Lambda may assume the API's role
data "aws_iam_policy_document" "lambda_trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

# One role per function, each with only what that function does
resource "aws_iam_role" "api" {
  name               = "${var.name}-api"
  assume_role_policy = data.aws_iam_policy_document.lambda_trust.json
  # The ceiling set in neon1-aws-core; this stack can't create or change the role without it
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# The pre sign-up trigger's role
resource "aws_iam_role" "trigger" {
  name               = "${var.name}-auth-trigger"
  assume_role_policy = data.aws_iam_policy_document.lambda_trust.json
  # The ceiling set in neon1-aws-core; this stack can't create or change the role without it
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# The API: its table, client files under t/, invites in Cognito, and mail from our identity
data "aws_iam_policy_document" "api" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.api.arn}:*", "${aws_cloudwatch_log_group.worker.arn}:*", "${aws_cloudwatch_log_group.erased.arn}:*"]
  }
  statement {
    sid       = "Table"
    actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Query", "dynamodb:BatchGetItem", "dynamodb:ConditionCheckItem"]
    resources = [var.table_arn, "${var.table_arn}/index/*"]
  }
  # Long jobs handed to the worker, which runs as this same role: this one function, nothing else
  statement {
    sid       = "Worker"
    actions   = ["lambda:InvokeFunction"]
    resources = ["arn:aws:lambda:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:function:${var.name}-worker"]
  }
  statement {
    sid       = "Docs"
    actions   = ["s3:GetObject", "s3:GetObjectAttributes", "s3:PutObject", "s3:DeleteObject", "s3:GetObjectTagging"]
    resources = ["${var.docs_bucket_arn}/t/*"]
  }
  # Locked copies of signed agreements, approvals, invoices, and payments; written once, never deleted
  statement {
    sid       = "Records"
    actions   = ["s3:PutObject", "s3:PutObjectRetention"]
    resources = ["${var.records_bucket_arn}/*"]
  }
  # Stripe's and Turnstile's keys and the API's own, read once per cold start, and the authenticator key, read when first needed
  statement {
    sid     = "StripeKeys"
    actions = ["ssm:GetParameters"]
    resources = [
      aws_ssm_parameter.stripe_key.arn, aws_ssm_parameter.stripe_webhook.arn, aws_ssm_parameter.turnstile_secret.arn, aws_ssm_parameter.totp_key.arn,
      aws_ssm_parameter.origin_secret.arn, aws_ssm_parameter.session_key.arn, aws_ssm_parameter.phone_hold.arn,
      aws_ssm_parameter.signin_client_secret.arn,
    ]
  }
  # The private rules for counting requests by how automated they look, put in by neon1-app-core's scripts/request-signs.sh.
  # Until they are there, requests are counted as unread
  statement {
    sid       = "RequestSigns"
    actions   = ["ssm:GetParameters"]
    resources = ["arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${local.request_signs_param}"]
  }
  # The dev API reads its allowed SMS destinations from a separately managed SecureString
  dynamic "statement" {
    for_each = var.sms_allowlist_parameter == "" ? [] : [var.sms_allowlist_parameter]
    content {
      sid       = "SmsAllowlist"
      actions   = ["ssm:GetParameters"]
      resources = ["arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${statement.value}"]
    }
  }
  # neon1's alert service: this one function, nothing else
  dynamic "statement" {
    for_each = var.notify_function_arn == "" ? [] : [var.notify_function_arn]
    content {
      sid       = "NotifyInvoke"
      actions   = ["lambda:InvokeFunction"]
      resources = [statement.value]
    }
  }
  dynamic "statement" {
    for_each = var.verify_function_arn == "" ? [] : [var.verify_function_arn]
    content {
      sid       = "VerifyInvoke"
      actions   = ["lambda:InvokeFunction"]
      resources = [statement.value]
    }
  }
  # After "This wasn't me": cleans the account at Cognito, with rights this role doesn't have
  statement {
    sid       = "AfterReportInvoke"
    actions   = ["lambda:InvokeFunction"]
    resources = [aws_lambda_function.after_report.arn]
  }
  # bright, told when an account is signed out everywhere or reported
  dynamic "statement" {
    for_each = var.bright_function_arn == "" ? [] : [var.bright_function_arn]
    content {
      sid       = "BrightInvoke"
      actions   = ["lambda:InvokeFunction"]
      resources = [statement.value]
    }
  }
  # neon1-notify's reply secret, to sign project messages' Reply-To addresses
  dynamic "statement" {
    for_each = var.reply_secret_parameter == "" ? [] : [var.reply_secret_parameter]
    content {
      sid       = "ReplySecret"
      actions   = ["ssm:GetParameters"]
      resources = ["arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${statement.value}"]
    }
  }
  # The Pushover keys for chat alerts, when this environment has them
  dynamic "statement" {
    for_each = var.pushover_token_parameter == "" || var.pushover_user_parameter == "" ? [] : [[var.pushover_token_parameter, var.pushover_user_parameter]]
    content {
      sid       = "PushoverKeys"
      actions   = ["ssm:GetParameters"]
      resources = [for p in statement.value : "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${p}"]
    }
  }
  # SecureString decryption, only through SSM
  statement {
    sid       = "StripeKeysDecrypt"
    actions   = ["kms:Decrypt"]
    resources = ["arn:aws:kms:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:key/*"]
    condition {
      test     = "StringEquals"
      variable = "kms:ViaService"
      values   = ["ssm.${data.aws_region.current.region}.amazonaws.com"]
    }
  }
  statement {
    sid       = "Directory"
    actions   = ["cognito-idp:AdminGetUser", "cognito-idp:AdminCreateUser", "cognito-idp:AdminDisableUser", "cognito-idp:AdminEnableUser", "cognito-idp:AdminUserGlobalSignOut", "cognito-idp:AdminSetUserMFAPreference", "cognito-idp:AdminDeleteUser", "cognito-idp:AdminListGroupsForUser", "cognito-idp:AdminRemoveUserFromGroup", "cognito-idp:ListUsers"]
    resources = [var.user_pool_arn]
  }
  # Texts only where this environment's sender is explicitly enabled
  dynamic "statement" {
    for_each = var.sms_number_arn == "" ? [] : [var.sms_number_arn]
    content {
      sid       = "Texts"
      actions   = ["sms-voice:SendTextMessage"]
      resources = [statement.value]
    }
  }
  # Mail from notify.neon1.tech. A message with attachments (a bug report with screenshots) goes out as a raw message, which SES
  # authorizes as ses:SendRawEmail, so both actions are allowed. SES also checks the recipient's identity when it's verified in this
  # account, so sends to @neon1.tech (the operators) need neon1.tech and its address identities too
  statement {
    sid       = "Mail"
    actions   = ["ses:SendEmail", "ses:SendRawEmail"]
    resources = [var.ses_identity_arn, "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:identity/neon1.tech", "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:identity/*@neon1.tech", "arn:aws:ses:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:configuration-set/${var.ses_configuration_set}"]
    # The sender must be on the notify subdomain: the neon1.tech identities above are here only as recipients
    condition {
      test     = "StringLike"
      variable = "ses:FromAddress"
      values   = ["*@notify.neon1.tech"]
    }
  }
  # Who may not sign up, shared with Bright and admin: read at sign-up, review requests written
  dynamic "statement" {
    for_each = var.guard_table_arn == "" ? [] : [var.guard_table_arn]
    content {
      sid       = "SignupGuard"
      actions   = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"]
      resources = [statement.value]
    }
  }
  # Trin: its answering model through its US profile, and the embedding model it searches with
  dynamic "statement" {
    for_each = var.trin_model == "" ? [] : [var.trin_model]
    content {
      sid     = "Trin"
      actions = ["bedrock:InvokeModel"]
      resources = [
        "arn:aws:bedrock:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:inference-profile/${statement.value}",
        "arn:aws:bedrock:us-*::foundation-model/${replace(statement.value, "/^(us|global)\\./", "")}",
        "arn:aws:bedrock:${data.aws_region.current.region}::foundation-model/${var.trin_embed}",
      ]
    }
  }
}

# Attach the API policy to the API role
resource "aws_iam_role_policy" "api" {
  role   = aws_iam_role.api.id
  policy = data.aws_iam_policy_document.api.json
}

# The trigger only looks up whether an email was invited
data "aws_iam_policy_document" "trigger" {
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.trigger.arn}:*"]
  }
  statement {
    actions   = ["dynamodb:GetItem"]
    resources = [var.table_arn]
  }
}

# Attach the trigger policy to the trigger role
resource "aws_iam_role_policy" "trigger" {
  role   = aws_iam_role.trigger.id
  policy = data.aws_iam_policy_document.trigger.json
}

# The after-report function's role, under a ceiling of its own: the API's doesn't allow these
resource "aws_iam_role" "after_report" {
  name                 = "${var.name}-after-report"
  assume_role_policy   = data.aws_iam_policy_document.lambda_trust.json
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.after_report_boundary}"
}

# Switches off the authenticator, sets a password, signs in with it, and signs out everywhere. Passkeys are then read and deleted as the account itself
data "aws_iam_policy_document" "after_report" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.after_report.arn}:*"]
  }
  statement {
    sid       = "Account"
    actions   = ["cognito-idp:AdminSetUserPassword", "cognito-idp:AdminInitiateAuth", "cognito-idp:AdminUserGlobalSignOut", "cognito-idp:AdminSetUserMFAPreference"]
    resources = [var.user_pool_arn]
  }
}

resource "aws_iam_role_policy" "after_report" {
  role   = aws_iam_role.after_report.id
  policy = data.aws_iam_policy_document.after_report.json
}
