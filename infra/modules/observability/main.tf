# infra/modules/observability/main.tf - Alarms that email Pradeep, and a budget for the portal's own
# spend.


# Inputs: who to tell, what to watch, and the monthly budget
variable "name" {
  description = "Prefix for alarm and topic names"
  type        = string
}

variable "alert_email" {
  description = "Address alarms and budget notices go to"
  type        = string
}

variable "api_function" {
  description = "Name of the API function to watch"
  type        = string
}

variable "worker_function" {
  description = "Name of the API's worker function, watched with it"
  type        = string
}

variable "erased_function" {
  description = "Name of the function bright's erasure calls, watched with the API"
  type        = string
}

variable "trigger_function" {
  description = "Name of the sign-up trigger's function to watch"
  type        = string
}

variable "report_function" {
  description = "Name of the function that cleans a reported account"
  type        = string
}

variable "api_id" {
  description = "ID of the HTTP API to watch"
  type        = string
}

variable "table_name" {
  description = "Name of the app's table"
  type        = string
}

# Which environment's outbox numbers to watch (the API labels them Env=dev or Env=prod)
variable "env" {
  description = "Environment this copy serves, such as dev or prod"
  type        = string
  default     = "prod"
}

variable "monthly_budget_usd" {
  description = "Monthly spend that sends a notice, in dollars"
  type        = number
  default     = 10
}


# Alarm emails. The subscription must be confirmed once from the inbox
resource "aws_sns_topic" "alerts" {
  name = "${var.name}-alerts"
}


# One email subscriber; AWS emails a confirmation link first
resource "aws_sns_topic_subscription" "email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}


# Each alarm: metric, threshold over five minutes, and what it means in plain words
locals {
  alarms = {
    api-errors = {
      namespace = "AWS/Lambda", metric = "Errors", stat = "Sum", threshold = 3
      dims      = {}
      functions = [var.api_function, var.worker_function, var.erased_function]
      what      = "The 1NEON API, its worker, or its erasure function threw errors."
    }
    trigger-errors = {
      namespace = "AWS/Lambda", metric = "Errors", stat = "Sum", threshold = 10
      dims      = { FunctionName = var.trigger_function }
      what      = "Many refused or failed sign-ups (uninvited attempts or a broken trigger)."
    }
    after-report-errors = {
      namespace = "AWS/Lambda", metric = "Errors", stat = "Sum", threshold = 1
      dims      = { FunctionName = var.report_function }
      what      = "Someone said a sign-in wasn't theirs, and what was added to their account at Cognito may still be there. Their link works again; if they don't come back to it, help them."
    }
    http-5xx = {
      namespace = "AWS/ApiGateway", metric = "5xx", stat = "Sum", threshold = 5
      dims      = { ApiId = var.api_id }
      what      = "The HTTP API returned server errors."
    }
    # No alarm on refused calls: neon1-aws-core's neon1-functions-throttled watches every function at once,
    # and none on the table's throttling: an on-demand table refuses only above thousands of units a second, and what the SDK's
    # retries don't absorb is an API error, counted here
    # Runaway reads cost money before they throttle (on demand never throttles them): about 2 million read
    # units an hour, where a normal hour is under 100 thousand
    table-reads = {
      namespace = "AWS/DynamoDB", metric = "ConsumedReadCapacityUnits", stat = "Sum", threshold = 170000
      dims      = { TableName = var.table_name }
      what      = "The table is being read at over 2 million read units an hour, about $0.25 an hour. Something is reading it whole in a loop."
    }
    # The outbox worker reports these each minute, labelled by environment; silence means this
    # environment's worker itself stopped
    outbox-age = {
      namespace = "1NEON", metric = "OutboxOldestAgeSec", stat = "Maximum", threshold = 900, missing = "breaching"
      dims      = { Env = var.env }
      what      = "A notification, invitation, or contact form message has waited over 15 minutes, or the outbox worker isn't running."
    }
    # The timed passes report this each minute (apps/api/src/handlers/api.ts). Most minutes it is 0. Three in five minutes means
    # a step is failing or left out most runs (a step failing every run counts four or five, so five would come and go), and
    # silence means the passes themselves stopped. Apply this after the code that reports it is live, or it starts in alarm
    timed-passes = {
      namespace = "1NEON", metric = "TimedStepsNotRun", stat = "Sum", threshold = 3, missing = "breaching"
      dims      = { Env = var.env }
      what      = "1NEON's timed passes (automatic charges, overdue marks, reminders, deletions) have steps that aren't running, or stopped altogether. Search the API's log group for scheduled step."
    }
    outbox-failed = {
      namespace = "1NEON", metric = "OutboxFailed", stat = "Sum", threshold = 1
      dims      = { Env = var.env }
      what      = "A notification or invitation gave up after its retries. The failed row stays in the OUTBOX partition for 30 days. A record copy never gives up: it shows as outbox-age instead."
    }
    # Errors the API handled and logged, which no other alarm sees: a charge that couldn't run, a pass that died, an
    # alert service that is down. One alone is often a single refused email, so three in five minutes
    logged-errors = {
      namespace = "1NEON", metric = "LoggedErrors-${var.env}", stat = "Sum", threshold = 3
      dims      = {}
      what      = "The 1NEON API logged three or more errors in five minutes. Search its log group for ERROR."
    }
    # A charge or a payment record that failed is worth one alone
    money-errors = {
      namespace = "1NEON", metric = "MoneyErrors-${var.env}", stat = "Sum", threshold = 1
      dims      = {}
      what      = "An automatic charge, a payment check, or a record copy failed. Search the API's log group for autopay, payment check, or record copy."
    }
    # One crash can be one odd browser; three in five minutes is a broken page. Anyone can send a report, so it has its own count
    pages-crashed = {
      namespace = "1NEON", metric = "PagesCrashed-${var.env}", stat = "Sum", threshold = 3
      dims      = {}
      what      = "Three or more of 1NEON's pages crashed in five minutes. Search the API's log group for page crashed: each line names the file and line."
    }
    # The API counts each one (apps/api/src/inspect.ts), so one nobody at neon1 opened is noticed at once
    page-check-opened = {
      namespace = "1NEON", metric = "InspectionOpened", stat = "Sum", threshold = 1
      dims      = { Env = var.env }
      what      = "A read-only page check was opened on 1NEON. If neon1 didn't open it, end it with n1 inspect close and find who can invoke the API function."
    }
    # The API counts these as they happen (apps/api/src/lib/refusals.ts). One person who mistypes gets five tries at a code,
    # so ten in five minutes is more than one person having trouble. A page left open after access ends asks about 50
    # times in five minutes, so refused requests start above that
    signin-failures = {
      namespace = "1NEON", metric = "SignInFailed", stat = "Sum", threshold = 10
      dims      = { Env = var.env }
      what      = "Ten or more failed sign-ins or wrong codes on 1NEON in five minutes. Search the API's log group for SignInFailed to see which accounts."
    }
    denied-requests = {
      namespace = "1NEON", metric = "RequestDenied", stat = "Sum", threshold = 60
      dims      = { Env = var.env }
      what      = "Sixty or more requests on 1NEON in five minutes that the account isn't allowed. Search the API's log group for RequestDenied to see who and where."
    }
  }
}


# Each error line the API logs, counted. Lambda's JSON logs give console.error the level ERROR and put the API's own JSON
# line in `message`, so its words are matched as text. Stripe's list timing out now and then isn't counted: it is read again five minutes later,
# nothing is charged meanwhile, and the API emails neon1 itself if that goes on (settle.ts)
locals {
  log_metrics = {
    LoggedErrors = "{ $.level = \"ERROR\" }"
    MoneyErrors  = "{ $.level = \"ERROR\" && ($.message = \"*autopay*\" || $.message = \"*payment check*\" || $.message = \"*record copy*\") }"
    PagesCrashed = "{ $.level = \"WARN\" && $.message = \"*page crashed*\" }"
  }
}

# The worker logs the same way, into the same counts
resource "aws_cloudwatch_log_metric_filter" "worker" {
  for_each       = local.log_metrics
  name           = "${var.name}-worker-${each.key}"
  log_group_name = "/aws/lambda/${var.worker_function}"
  pattern        = each.value

  metric_transformation {
    namespace = "1NEON"
    name      = "${each.key}-${var.env}"
    value     = "1"
  }
}

# So does the one bright calls. It answers bright with an error instead of failing, so only its log shows one
resource "aws_cloudwatch_log_metric_filter" "erased" {
  for_each       = local.log_metrics
  name           = "${var.name}-erased-${each.key}"
  log_group_name = "/aws/lambda/${var.erased_function}"
  pattern        = each.value

  metric_transformation {
    namespace = "1NEON"
    name      = "${each.key}-${var.env}"
    value     = "1"
  }
}

resource "aws_cloudwatch_log_metric_filter" "this" {
  for_each       = local.log_metrics
  name           = "${var.name}-${each.key}"
  log_group_name = "/aws/lambda/${var.api_function}"
  pattern        = each.value

  metric_transformation {
    namespace = "1NEON"
    # Named by environment, since a log line doesn't carry one to label it with
    name  = "${each.key}-${var.env}"
    value = "1"
  }
}


# The ones that can't wait for email. neon1-aws-core's topic (account/uptime.tf) sends them through neon1-notify as one
# email and one phone push, so they leave the email-only topic above and nothing arrives twice. A few on purpose: a phone
# that buzzes for everything gets ignored. A page check is one neon1 opens itself after releases, so it stays email. If
# that path fails, aws-core's own alarm emails directly and keeps the alert
locals {
  phone           = ["http-5xx", "outbox-age", "timed-passes", "money-errors"]
  phone_topic_arn = "arn:aws:sns:us-east-1:${data.aws_caller_identity.current.account_id}:neon1-uptime"
}

# Alarm on breach and on recovery; quiet periods count as fine
resource "aws_cloudwatch_metric_alarm" "this" {
  for_each          = local.alarms
  alarm_name        = "${var.name}-${each.key}"
  alarm_description = each.value.what
  # One with `functions` adds their metric up, so it stays one alarm
  namespace           = can(each.value.functions) ? null : each.value.namespace
  metric_name         = can(each.value.functions) ? null : each.value.metric
  statistic           = can(each.value.functions) ? null : each.value.stat
  dimensions          = can(each.value.functions) ? null : each.value.dims
  period              = can(each.value.functions) ? null : 300
  evaluation_periods  = 1
  threshold           = each.value.threshold
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = lookup(each.value, "missing", "notBreaching")
  alarm_actions       = [contains(local.phone, each.key) ? local.phone_topic_arn : aws_sns_topic.alerts.arn]
  ok_actions          = [contains(local.phone, each.key) ? local.phone_topic_arn : aws_sns_topic.alerts.arn]

  dynamic "metric_query" {
    for_each = { for i, name in lookup(each.value, "functions", []) : "m${i}" => name }
    content {
      id = metric_query.key
      metric {
        namespace   = each.value.namespace
        metric_name = each.value.metric
        stat        = each.value.stat
        period      = 300
        dimensions  = { FunctionName = metric_query.value }
      }
    }
  }
  dynamic "metric_query" {
    for_each = can(each.value.functions) ? [1] : []
    content {
      id          = "total"
      expression  = "SUM(METRICS())"
      label       = each.value.metric
      return_data = true
    }
  }
}


# neon1-aws-core's account stack owns this topic, which sends budget alerts through neon1-notify
data "aws_caller_identity" "current" {}

locals {
  cost_topic_arn = "arn:aws:sns:us-east-1:${data.aws_caller_identity.current.account_id}:neon1-cost-alerts"
}


# Counts only resources tagged Project=1neon (activate that cost allocation tag once in Billing)
resource "aws_budgets_budget" "portal" {
  name         = var.name
  budget_type  = "COST"
  limit_amount = tostring(var.monthly_budget_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  # Only the portal's own tagged spend
  cost_filter {
    name   = "TagKeyValue"
    values = ["user:Project$1neon"]
  }

  # Warn at 80 percent forecast and again at 100 percent actual
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.alert_email]
    subscriber_sns_topic_arns  = [local.cost_topic_arn]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
    subscriber_sns_topic_arns  = [local.cost_topic_arn]
  }
}


# Other alarms can publish to the same topic
output "topic_arn" {
  description = "Topic alarms publish to"
  value       = aws_sns_topic.alerts.arn
}
