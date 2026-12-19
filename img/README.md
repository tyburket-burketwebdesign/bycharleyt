# Images

The old WordPress URLs are dead — bycharleyt.com points at Vercel now, so
anything under /wp-content/ returns 403. Every image has to live in this folder.

Until a file is added the page shows a styled blush panel in its place, so
nothing looks broken. Add the files and they take over automatically.

## Photos

| File        | Where it shows                | Size      | Source |
|-------------|-------------------------------|-----------|--------|
| `hero.jpg`  | Arch beside "Hi, I'm Charley" | 864 x 1080 (4:5) | Her TikTok profile photo, cropped from the 1080px original |
| `about.jpg` | Arch in the About section     | 540 x 720 (3:4)  | Cover frame from the blush tulle midi video |

Both came off TikTok on 19 Dec 2026, so the site no longer depends on the dead
WordPress URLs. Swap in better photos any time by replacing these two files at
the same aspect ratios. If you change the ratio, update the `width`/`height`
attributes on those two `<img>` tags in `index.html` to match, or the page will
shift as they load.

The About crop deliberately starts below the chin. Her TikTok covers are
mid-video frames where her face sits at the very top, and the arch's curved top
slices through it. An outfit crop reads as intentional; a half-face doesn't.

## Video covers

Done — all six are in `covers/` at 540 x 960, pulled from TikTok on 19 Dec 2026.
They total about 400KB and all load on page load.

If you swap a video in `index.html`, replace its cover here under the same name:

```
covers/blue-wedding-guest-dress.jpg
covers/obsessed-with-this-dress.jpg
covers/lace-bra-thank-me-later.jpg
covers/lace-layering-piece.jpg
covers/bridal-and-engagement.jpg
covers/feelingirl-bodysuit.jpg
```

Each filename is wired to a specific `data-tt` video ID in `index.html`, so keep
the names exactly as above.

## Export settings

All six covers load immediately on page load rather than lazily, because the
grid is the main thing people come to see. That only stays fast if the files
are small:

- Covers: 640px wide, JPEG quality ~80. Should land around 50-80KB each.
  They display at roughly 330px, so 640 is the retina size and anything
  bigger is wasted bytes.
- Photos: long edge 1200px max, JPEG quality ~80.

WebP is roughly 30% smaller again if the export tool offers it. Change the
extension in `index.html` to match if you use it.
