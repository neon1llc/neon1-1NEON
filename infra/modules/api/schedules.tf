# infra/modules/api/schedules.tf - What runs every minute: the outbox, and the passes over every organization.


# Once a minute the same function sends what the outbox holds (emails, texts, invitations), and in a second run of its
# own (split_passes) goes over every organization (automatic charges, reminders). Requests only queue messages, so a slow provider
# never holds one up. Scheduled rules cost nothing
resource "aws_cloudwatch_event_rule" "outbox" {
  name                = "${var.name}-outbox"
  description         = "Send queued 1NEON notifications and invitations"
  schedule_expression = "rate(1 minute)"
}

# The schedule's target is the API function; the handler tells the callers apart by source, and the two runs by pass
resource "aws_cloudwatch_event_target" "outbox" {
  rule = aws_cloudwatch_event_rule.outbox.name
  arn  = aws_lambda_function.api.arn
  # Without the split, the plain schedule event: one run does everything, in order
  input = var.split_passes ? jsonencode({ source = "aws.events", pass = "queue" }) : null
  # A missed minute is covered by the next one, so no retries of a stale pass
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 0
  }
}

# With split_passes on, the same schedule starts the sweeps in their own run
resource "aws_cloudwatch_event_target" "sweeps" {
  count = var.split_passes ? 1 : 0
  rule  = aws_cloudwatch_event_rule.outbox.name
  arn   = aws_lambda_function.api.arn
  input = jsonencode({ source = "aws.events", pass = "sweeps" })
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 0
  }
}

# Only this rule may invoke the function from EventBridge
resource "aws_lambda_permission" "outbox" {
  statement_id  = "AllowOutboxSchedule"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.outbox.arn
}
