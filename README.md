# ASME GECBH website

The website of the ASME Student Section, Government Engineering College, Barton Hill.

It is a plain static site: six HTML pages, one stylesheet and images. No build step, no database, nothing to install. Any static host can serve this folder as it is.

## What is where

| File or folder | What it is |
| --- | --- |
| `index.html` | Home: who we are, what we do, awards, past chairs |
| `committee.html` | Executive committee with photos |
| `teams.html` | Student teams |
| `events.html` | EFx GECBH feature, then every event since 2019 |
| `join.html` | How to join |
| `contact.html` | Contact details |
| `css/style.css` | All styling (colours, fonts, layout) |
| `assets/people/` | Committee photos |
| `assets/posters/2026/` | Large posters for 2026 events |
| `assets/posters/old/` | Small posters for 2019–2025 events |
| `assets/efx/` | EFx GECBH 2025 photos |

## Editing

Open any `.html` file in a text editor (VS Code works well), change the text, save, and upload again. Keep file names and folder names the same, or links will break.

To add an event: copy an existing row in the right year's table in `events.html`, and if it has a poster, put the image in `assets/posters/` and copy an existing `<li>` in that year's poster strip.

House rules used on this site:
- Always "student section", never "student chapter".
- Always "ASME DRIFT GECBH" and "ASME GECBH Women in Engineering".
- Nothing with an expiry date (no "registrations open now").
- No students' phone numbers.

## Hosting on GitHub Pages (free)

1. Create a GitHub account for the section (not a personal one), for example `asmegecbh`.
2. Create a new public repository, for example `website`.
3. Click "Add file" → "Upload files", drag in everything inside this folder (not the folder itself), and commit.
4. Go to Settings → Pages. Under "Build and deployment", choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
5. After a minute the site is live at `https://asmegecbh.github.io/website/`.

## Using your own domain (for example asmegecbh.com)

1. In GitHub: Settings → Pages → Custom domain, type `asmegecbh.com`, save. Tick "Enforce HTTPS" once it becomes available.
2. At the domain seller (GoDaddy): open the domain's DNS settings and add:
   - Four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
   - One `CNAME` record for `www` pointing to `asmegecbh.github.io`
   - Delete any existing `A` record for `@` that points elsewhere (the seller's "parked" page).
3. DNS changes can take up to a day to work everywhere.

## Moving to a different domain later

Nothing in the files mentions the domain. Buy the new domain, change the custom domain in GitHub Pages, and add the same DNS records at the new seller. The site itself does not change.
