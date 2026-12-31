# infra/envs/prod/terraform.tfvars - Values for production. Nothing here is secret: keys go in Parameter Store by hand.


domain          = "neon1.tech"
zone_id         = "Z009089523ACQHD83TGQI"
distribution_id = "EKL1R4AOR1VRG"
operator_emails = "pradeep@neon1.tech,neon1llc@gmail.com"
alert_email     = "neon1llc@gmail.com"

# Feature switches
# neon1-verify's human check on the site forms. `node scripts/human-check.mjs prod off` in neon1-verify turns it off with no deploy
human_check  = true
bright       = true
malware_scan = true
# Off until carriers deliver, which waits on the toll-free registration
texts_live = false
# Turn off, and let that deploy finish, before any rollback to code older than the event's `pass`
split_passes = true
# Google sign-in is off while this is empty
google_client_id = ""
