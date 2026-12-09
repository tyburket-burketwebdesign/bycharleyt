# Images

The page looks for these five files here first. If one is missing it falls back
to the matching URL on the current WordPress site, so the page never breaks.

| File in this folder     | Falls back to                                      |
|-------------------------|----------------------------------------------------|
| hero.png                | /uploads/2026/04/Hero_Charley-1.png                 |
| charley-field.jpg       | /uploads/2026/04/Charley3-scaled-e1775958712459.jpg |
| charley-studio.jpg      | /uploads/2026/04/Charley4-1-scaled.jpg              |
| charley-field2.jpg      | /uploads/2026/04/Charley6-1-scaled.jpg              |

Download each from bycharleyt.com, drop it in with the name on the left, and the
site stops depending on WordPress. Worth doing before you point the domain at
Vercel, since the WordPress URLs go away with it.

Resize to about 1600px on the long edge and save as WebP if you want them faster.
