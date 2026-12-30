# infra/modules/data/main.tf - One DynamoDB table for everything (single-table design), on demand,
# with point-in-time recovery.


# Inputs
variable "name" {
  description = "Name of the table"
  type        = string
}


# On-demand billing and deletion protection; the repository owns the key layout
resource "aws_dynamodb_table" "main" {
  name                        = var.name
  billing_mode                = "PAY_PER_REQUEST"
  hash_key                    = "PK"
  range_key                   = "SK"
  deletion_protection_enabled = true

  # Key attributes only; every other field is schemaless
  attribute {
    name = "PK"
    type = "S"
  }
  attribute {
    name = "SK"
    type = "S"
  }
  attribute {
    name = "GSI1PK"
    type = "S"
  }
  attribute {
    name = "GSI1SK"
    type = "S"
  }
  attribute {
    name = "GSI2PK"
    type = "S"
  }
  attribute {
    name = "GSI2SK"
    type = "S"
  }

  # GSI1: a person's organizations. GSI2: every tenant and every project, for the All clients view
  global_secondary_index {
    name            = "GSI1"
    hash_key        = "GSI1PK"
    range_key       = "GSI1SK"
    projection_type = "ALL"
  }
  global_secondary_index {
    name            = "GSI2"
    hash_key        = "GSI2PK"
    range_key       = "GSI2SK"
    projection_type = "ALL"
  }

  # Edit markers and old audit rows expire on their own
  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  # Feeds the locked copy of the audit trail (modules/audit-copy)
  stream_enabled   = true
  stream_view_type = "NEW_AND_OLD_IMAGES"

  # Restore to any second in the last 35 days
  point_in_time_recovery { enabled = true }
  # AWS-owned key: no KMS requests. enabled = true would use the aws/dynamodb key and count every read against the KMS free tier
  server_side_encryption { enabled = false }
}


# The API and alarms need the table's name and ARN
output "name" {
  description = "Name of the table"
  value       = aws_dynamodb_table.main.name
}

output "arn" {
  description = "ARN of the table"
  value       = aws_dynamodb_table.main.arn
}

output "stream_arn" {
  description = "ARN of the table's change stream"
  value       = aws_dynamodb_table.main.stream_arn
}
