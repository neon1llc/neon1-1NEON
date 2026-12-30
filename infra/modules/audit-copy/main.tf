# infra/modules/audit-copy/main.tf - A second copy of the audit trail that the API can't change: the table's stream feeds
# one small function (index.mjs) with a role of its own, which can only add objects to a bucket that locks them.


variable "name" {
  description = "Name of the function and its role"
  type        = string
}

variable "bucket" {
  description = "Name of the locked bucket."
  type        = string
}

variable "stream_arn" {
  description = "ARN of the table's change stream"
  type        = string
}

variable "boundary" {
  description = "Permission ceiling for the roles made here"
  type        = string
}

variable "lock_days" {
  description = "How long a copy can't be changed or removed."
  type        = number
  default     = 90
}

variable "keep_days" {
  description = "When copies expire."
  type        = number
  default     = 365
}

variable "log_retention_days" {
  description = "Days logs are kept"
  type        = number
  default     = 90
}

variable "alarm_actions" {
  description = "Topics told when an alarm fires; empty tells no one"
  type        = list(string)
  default     = []
}


# The account ID, for the boundary's ARN
data "aws_caller_identity" "current" {}


# --- The bucket ---


# Object Lock can only be turned on when a bucket is created; never force-destroy
resource "aws_s3_bucket" "copies" {
  bucket              = var.bucket
  object_lock_enabled = true
  force_destroy       = false
}

resource "aws_s3_bucket_ownership_controls" "copies" {
  bucket = aws_s3_bucket.copies.id
  rule { object_ownership = "BucketOwnerEnforced" }
}

resource "aws_s3_bucket_public_access_block" "copies" {
  bucket                  = aws_s3_bucket.copies.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Object Lock needs versioning
resource "aws_s3_bucket_versioning" "copies" {
  bucket = aws_s3_bucket.copies.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "copies" {
  bucket = aws_s3_bucket.copies.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}

# Every copy is locked as it lands. Governance mode: only someone with the bypass permission can shorten it
resource "aws_s3_bucket_object_lock_configuration" "copies" {
  bucket = aws_s3_bucket.copies.id
  rule {
    default_retention {
      mode = "GOVERNANCE"
      days = var.lock_days
    }
  }
  depends_on = [aws_s3_bucket_versioning.copies]
}

# Gone after a year, once the lock is long over
resource "aws_s3_bucket_lifecycle_configuration" "copies" {
  bucket = aws_s3_bucket.copies.id
  rule {
    id     = "expire"
    status = "Enabled"
    filter {}
    expiration { days = var.keep_days }
    noncurrent_version_expiration { noncurrent_days = 1 }
    abort_incomplete_multipart_upload { days_after_initiation = 2 }
  }
  rule {
    id     = "markers"
    status = "Enabled"
    filter {}
    expiration { expired_object_delete_marker = true }
  }
  depends_on = [aws_s3_bucket_versioning.copies]
}

# TLS only
resource "aws_s3_bucket_policy" "copies" {
  bucket = aws_s3_bucket.copies.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "TlsOnly"
      Effect    = "Deny"
      Principal = "*"
      Action    = "s3:*"
      Resource  = [aws_s3_bucket.copies.arn, "${aws_s3_bucket.copies.arn}/*"]
      Condition = { Bool = { "aws:SecureTransport" = "false" } }
    }]
  })
  depends_on = [aws_s3_bucket_public_access_block.copies]
}


# --- The function ---


# Its own source; the AWS SDK comes with the runtime
data "archive_file" "fn" {
  type        = "zip"
  output_path = "${path.module}/.audit-copy.zip"
  source_file = "${path.module}/index.mjs"
}

# Only Lambda may take the role
data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "fn" {
  name                 = "${var.name}-audit-copy"
  assume_role_policy   = data.aws_iam_policy_document.trust.json
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.boundary}"
}

# Read the stream, add objects, write its log. Not read or remove a copy, and not touch the table
data "aws_iam_policy_document" "fn" {
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.fn.arn}:*"]
  }
  statement {
    actions   = ["dynamodb:DescribeStream", "dynamodb:GetRecords", "dynamodb:GetShardIterator", "dynamodb:ListStreams"]
    resources = [var.stream_arn]
  }
  statement {
    actions   = ["s3:PutObject"]
    resources = ["${aws_s3_bucket.copies.arn}/*"]
  }
}

resource "aws_iam_role_policy" "fn" {
  role   = aws_iam_role.fn.id
  policy = data.aws_iam_policy_document.fn.json
}

resource "aws_cloudwatch_log_group" "fn" {
  name              = "/aws/lambda/${var.name}-audit-copy"
  retention_in_days = var.log_retention_days
}

resource "aws_lambda_function" "fn" {
  function_name    = "${var.name}-audit-copy"
  role             = aws_iam_role.fn.arn
  runtime          = "nodejs24.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  memory_size      = 256
  timeout          = 30
  filename         = data.archive_file.fn.output_path
  source_code_hash = data.archive_file.fn.output_base64sha256
  environment { variables = { BUCKET = aws_s3_bucket.copies.id } }
  depends_on = [aws_cloudwatch_log_group.fn]
}

# Only audit and security rows wake it. A batch that fails is tried until the stream drops it after a day, and the alarm
# below says so within the hour
resource "aws_lambda_event_source_mapping" "stream" {
  event_source_arn               = var.stream_arn
  function_name                  = aws_lambda_function.fn.arn
  starting_position              = "LATEST"
  batch_size                     = 100
  bisect_batch_on_function_error = true
  filter_criteria {
    filter { pattern = jsonencode({ dynamodb = { NewImage = { type = { S = ["audit", "security"] } } } }) }
    filter { pattern = jsonencode({ dynamodb = { OldImage = { type = { S = ["audit", "security"] } } } }) }
  }
  depends_on = [aws_iam_role_policy.fn, aws_s3_bucket_object_lock_configuration.copies]
}


# Copies falling behind: the oldest row waiting is over half an hour old
resource "aws_cloudwatch_metric_alarm" "behind" {
  alarm_name          = "${var.name}-audit-copy-behind"
  alarm_description   = "Audit rows have waited over 30 minutes to be copied to ${var.bucket}. They are lost to the copy after 24 hours. Read the ${var.name}-audit-copy function's log."
  namespace           = "AWS/Lambda"
  metric_name         = "IteratorAge"
  statistic           = "Maximum"
  dimensions          = { FunctionName = aws_lambda_function.fn.function_name }
  period              = 300
  evaluation_periods  = 1
  threshold           = 1800000
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = var.alarm_actions
  ok_actions          = var.alarm_actions
}


output "bucket" {
  description = "Name of the bucket"
  value       = aws_s3_bucket.copies.id
}
