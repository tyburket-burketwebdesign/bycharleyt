# bycharleyt.com

Creator site for Charley Thompson. Two static pages and one serverless function
that emails the contact form. No build step, no framework, no dependencies.

```
index.html        home — portfolio: hero, the six videos, about, link to rates
work-with-me.html rates page — gifted collab, tiers, process, contact form
css/site.css      shared stylesheet for both pages
js/site.js        shared behaviour (nav, reveals, lazy embeds, form)
api/contact.js    POST endpoint that emails the form via Resend
img/              local copies of the photos (see img/README.md)
vercel.json       clean URLs, caching, security headers
```

`cleanUrls` is on, so `work-with-me.html` is served at `/work-with-me`. Link to it
without the extension.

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
   | `CONTACT_TO` | `charleytbusiness@gmail.com` |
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

`vercel dev` is the right way to preview, because the pages reference `/css/site.css`
and `/js/site.js` as absolute paths. Opening the file directly from disk will load the
page without styles.

## Editing the content

- **TikTok metrics** are hardcoded in the `.vid` cards and the `.roll` strip in
  `index.html`, plus the `.ticker` strip under the hero. Pulled from TikTok on
  9 Dec 2026; they don't self-update.
- **Videos** are set by the `data-tt` attribute on each `.vid__cover`, which takes
  the numeric ID from the end of a TikTok URL. Swap the ID, swap the video, and
  swap the matching cover image in `img/covers/`.
- **Images** all live in `img/`. See `img/README.md` for filenames and sizes.
- **Rates** live in the `.tiers` block in `work-with-me.html`.
- **Email address** appears in both pages' contact areas and footers, the JSON-LD
  block in `index.html`, and the `MAILTO` constant in `js/site.js`.
- **Colors and type** are CSS custom properties at the top of `css/site.css`.

**If you change `css/site.css` or `js/site.js`, bump the `?v=` number** on the
`<link>` and `<script>` tags in both HTML files. Those files are cached for an
hour, so without a new version string returning visitors get the new HTML with
the old CSS, and the page renders broken until their cache expires.

## Performance

The page loads no third-party frames. Video cards show a static cover image and
only create the TikTok iframe when someone clicks play, which is what keeps the
page fast — six embeds on load was pulling TikTok's whole player bundle six times.

Other things that matter if you edit it:

- Every image has explicit `width`/`height` so nothing shifts as they load.
- The hero photo is `fetchpriority="high"`. All six video covers load eagerly,
  since the grid is the point of the page; only the About photo is lazy. Keep the
  covers small (see `img/README.md`) and six of them is a cheap load.
- The Google Fonts request asks only for weights 400 to 600, not the full
  300 to 900 range. Widening it costs real download size.
- A missing image doesn't break the layout; it falls back to a styled panel.
