# infra/envs/dev/terraform.tfvars - Values for dev.neon1.tech/1NEON. Nothing here is secret.


domain  = "neon1.tech"
zone_id = "Z009089523ACQHD83TGQI"
# The dedicated test inboxes are operators here; participant aliases have no operator role
operator_emails = "pradeep@neon1.tech,neon1.test@gmail.com,neon1llc.test@gmail.com"

# Feature switches
# The toll-free number is approved. Texts still go only to the numbers in the SMS allow-list parameter
texts_live  = true
human_check = true
# On since December 28, 2026: dev's code reads the event's `pass`
split_passes = true
