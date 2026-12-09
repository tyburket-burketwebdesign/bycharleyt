# bycharleyt.com

Single-page creator site for Charley Thompson. Static HTML with one serverless
function that emails the contact form. No build step, no framework, no dependencies.

```
index.html        the whole site
api/contact.js    POST endpoint that emails the form via Resend
img/              local copies of the photos (see img/README.md)
vercel.json       clean URLs, caching, security headers
```

## Deploying

1. Push this folder to a new GitHub repo.
2. In Vercel, **Add New → Project**, import the repo. Framework preset: **Other**.
   Leave build command and output directory empty.
3. Deploy. The static page works immediately; the form needs step two below.

## Making the form email you

The form posts to `/api/contact`, which hands off to [Resend](https://resend.com).
Free tier covers 3,000 emails a month, far more than this will ever use.

1. Create a Resend account and an API key at resend.com/api-keys.
2. In Vercel → your project → **Settings → Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | the key from Resend |
   | `CONTACT_TO` | `bycharleyt@gmail.com` |
   | `CONTACT_FROM` | `Charley Site <onboarding@resend.dev>` |

3. Redeploy so the variables take effect.

`onboarding@resend.dev` is Resend's shared sender and works with no setup, but it
can land in spam and only delivers to the address that owns the Resend account.
Once the domain is on Vercel, verify `bycharleyt.com` in Resend (it gives you three
DNS records) and change `CONTACT_FROM` to `Charley <hello@bycharleyt.com>`. Deliverability
gets much better and the email looks like it came from her.

Every submission sets `reply_to` to the brand's address, so hitting reply in Gmail
answers them directly.

### If the form fails

The page catches the error and shows the mailto fallback, so nobody hits a dead end.
To debug, open Vercel → Deployments → the deployment → **Functions → /api/contact**
and read the logs. The usual cause is a missing `RESEND_API_KEY` or an unverified
`CONTACT_FROM` domain.

## Spam

There's a hidden honeypot field named `company_website`. Bots fill it in, people
don't, and anything with it filled gets accepted and silently dropped. That handles
most of it. If spam ever becomes a real problem, Cloudflare Turnstile is the next step.

## Local preview

```bash
npx vercel dev
```

Or just open `index.html` in a browser. The page renders fine, but the form will
fail since there's no function running; that's expected.

## Editing the content

Everything lives in `index.html`. The things most likely to change:

- **TikTok metrics** are hardcoded in the `.vid` cards and the `.roll` strip.
  They were pulled from TikTok on 9 Dec 2026 and don't self-update.
- **Rates** are in the `.tiers` block.
- **Videos** are set by the `data-tt` attribute on each `.vid__frame`, which takes
  the numeric ID from the end of a TikTok URL. Swap the ID, swap the video.
- **Email address** appears in the contact section, the footer, the JSON-LD block,
  and the `MAILTO` constant in the script.
