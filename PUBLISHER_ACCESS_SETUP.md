# CCS Bahri – Public access and approved publishers

## Deployment
GitHub Pages serves `index.html` from the `main` branch. Allow a few minutes after a commit for Pages to redeploy.

## Supabase SQL (run in this order)
1. Run `supabase_access_control.sql`.
2. Run `supabase_bulletins.sql`.

Do not run these in reverse order. Never put the Supabase service_role key in the website.

## Authentication
- Keep Anonymous Sign-ins disabled.
- Enable Phone sign-in in Supabase Authentication → Sign In Providers.
- Configure a supported SMS provider and test delivery to Sudanese numbers before inviting publishers.
- This first version sends OTP by SMS to the approved phone number. WhatsApp delivery requires a separate WhatsApp Business / custom SMS provider integration; a WhatsApp number alone does not make Supabase deliver OTP through WhatsApp.
- Existing administrator email/password login remains available under “دخول مسؤول المنصة”.

## Usage
- Everyone can browse published content without an account.
- Only the administrator can add approved publisher phone numbers and assign modules under “اعتماد الناشرين”.
- Publishers sign in with the approved phone number and SMS code. Their publishing permissions are enforced by Supabase RLS policies, not only by hiding UI buttons.
- Publishers can post only in the modules assigned to them.
- Weekly bulletins use `ccs_bulletins` and are visible publicly when published.

## Phone format
Use E.164 format, for example `+2499XXXXXXXX`. Do not include spaces or local leading zero.
