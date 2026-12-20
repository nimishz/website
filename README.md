# Nimish Ugemuge — personal website

Live at **https://www.nimishu.com**. Saving `content/Website content.xlsx` updates the pages on this Mac and publishes them there about a minute later.

A fast static site built with HTML, CSS and a little JavaScript, with no dependencies and no build step. Open `index.html` in a browser, or drag the whole folder onto a host.

```
Website/
├── index.html                  ← Home: intro, work, contact
├── life.html                   ← Life: about, experience & education, recognition, life skills
├── publications.html           ← Publications: white paper + Medium
├── library.html                ← My library: non-fiction bookcase + scroll-animated fiction shelf
├── css/styles.css              ← design system: colors, fonts, spacing, layout
├── js/main.js                  ← mobile menu, scroll animations, copy-email button
├── js/library.js               ← both shelves: spine styles, topic tabs, notes panel, fiction scroll animation
├── favicon.png                 ← browser-tab icon (your avatar)
├── apple-touch-icon.png        ← icon when saved to an iPhone home screen
├── .github/workflows/publish.yml   ← tells GitHub how to put the site live (you won't need to touch it)
├── CNAME                       ← the site's address (www.nimishu.com)
├── content/
│   └── Website content.xlsx    ← YOUR TEXT: edit and save, and the pages update themselves
├── tools/
│   ├── update_site.py          ← copies the spreadsheet into the pages
│   ├── Turn on auto-update.command / Turn off auto-update.command
│   ├── Update and publish now.command   ← publish by hand (e.g. after changing a page or picture directly)
│   ├── update-log.txt          ← what each update changed, and anything to check
│   └── og-image.html           ← source of the link-preview picture
├── files/
│   └── Nimish_Ugemuge_Resume.pdf   ← résumé for every Résumé / "Download résumé" button
└── images/
    ├── logo-avatar.jpg                      ← your avatar logo (nav + footer)
    ├── headshot.jpg                         ← hero photo
    ├── speaking-fsbi-2023.webp              ← About section photo
    ├── logo-columbia.webp                   ← Columbia crest (logo strip + Education)
    ├── logo-ongc.png, logo-hilti.svg,
    │   logo-ul.png, logo-ggi.png            ← company logos (Home logo strip)
    ├── logo-ongc-round.png, logo-hilti-round.svg,
    │   logo-ul-mark.png, logo-ggi-mark.png,
    │   logo-nfsc.png                        ← round logo badges (Life: Experience & Education)
    ├── hpair-2025-*.jpg                     ← 2 HPAIR photos (Recognition)
    ├── og-image.jpg                         ← link-preview picture (LinkedIn, iMessage, Slack)
    ├── project-*.svg                        ← project art (placeholders)
    └── writing-air-quality-whitepaper.svg   ← white paper cover
```

## Update the site from the spreadsheet

Most of the text on the site comes from **`content/Website content.xlsx`**. Open it in Excel, change a yellow cell and save (⌘S). A few seconds later the pages update themselves and a "Website updated and published" notification appears. The change is live on www.nimishu.com about a minute after that (reload the page; if it still looks old, your browser may be showing a saved copy for a few minutes). If something needs fixing (a misspelt picture name, a row with no title), the notification says which tab and row, and the rest still updates.

| Tab | What it controls |
|---|---|
| Site text | Your domain, link-preview picture, Google description, booking link and button wording, résumé file, the speaking-photo caption and the HPAIR description |
| Portfolio | The project cards on Home. Add a case-study link and the card becomes clickable |
| Life skills | The cards at the bottom of the Life page |
| Articles | Medium posts on Publications (a "Coming soon" card shows while it's empty) |
| Books | The non-fiction bookcase on My library |
| Fiction | The scrolling fiction shelf on My library |

- **Add** something: fill in the next empty yellow row. **Hide** it: set "Show on site" to No. **Reorder**: move the row.
- **Pictures**: put the file in `images/` (book covers in `images/books/`) and type its file name in the sheet.
- **Don't** rename the tabs or change the green header rows: the script finds your text by them.
- In the pages, the parts that come from the spreadsheet sit between `<!-- AUTO:… -->` and `<!-- /AUTO:… -->` markers. Edit those in the spreadsheet, not the HTML: anything typed between the markers is replaced on the next save.

**How it runs.** A small background job on this Mac (`tools/com.nimishu.website-update.plist`, installed in `~/Library/LaunchAgents`) watches the `content` folder and runs `tools/update_site.py` when it changes. Double-click `tools/Turn off auto-update.command` to stop it, or `Turn on auto-update.command` to start it again. To run an update by hand, open Terminal in the website folder and type `python3 tools/update_site.py`. It uses the Python at `/Library/Frameworks/Python.framework/Versions/3.14/`; if you remove that Python, update the path in the `.plist` file and turn auto-update on again.

**Publishing.** After updating the pages, the same job sends everything that changed in the website folder (pages, pictures, the résumé) to GitHub, which puts it live. That includes pages or pictures you changed by hand. If you're offline, the notification says "updated on this Mac only", and it publishes with your next save, or double-click `tools/Update and publish now.command`. Every published version is kept, so nothing is ever lost.

## Pages

Menu: **Home · Work · Life · Publications · My library · Contact**, plus the Résumé and Book a call buttons. Work and Contact are sections of the Home page. On screens narrower than 1100px the menu becomes the ☰ button.

| Page | Sections | Status |
|---|---|---|
| `index.html` (Home) | Intro + headshot, logo strip, Work (3 project cards), free Notion templates, Contact | ⏳ project cards 1–3 are placeholders |
| `life.html` (Life) | About + speaking photo + skills, Experience & education, Recognition (HPAIR), Life skills | ✅ done |
| `publications.html` | White paper + Medium | ⏳ add articles once published |
| `library.html` (My library) | Non-fiction bookcase (topic tabs, click for notes) and a Fiction shelf where each novel steps off the shelf as you scroll | ⏳ 9 placeholder books + 5 placeholder novels, add yours |

### The header and footer are on every page
Each of the 4 pages has its own copy of the header (logo, menu, Résumé and Book a call buttons), the phone menu and the footer. The booking link, the booking-button wording and the résumé file are set once on the **Site text** tab and applied to all 4 pages. **Any other link in the header or footer has to be changed in all 4 files.**

## Common updates

### Update your résumé
Put the new PDF in `files/`. If it has the same name (`Nimish_Ugemuge_Resume.pdf`), you're done. If not, type the new file name on the **Site text** tab (Résumé file) and every Résumé button follows. The current file includes your phone number.

### Change the headshot
Overwrite `images/headshot.jpg`. If your face sits off-center in the frame, change `object-position: 50% 30%` under `.portrait-blob img` in `css/styles.css`. The second number moves the photo up or down.

### Edit Life skills
Use the **Life skills** tab: one row per card (emoji, title, a sentence or two, and a colour). For a photo at the top of a card, put it in `images/` and type its file name and a short description.

### Add a book to My library (non-fiction)
The non-fiction shelf is a bookcase: each book is a spine. Hovering lifts it; clicking pulls it out and opens your notes under the shelf. Use the **Books** tab: one row per book, newest first. The 9 placeholder rows say "Book title": type over them.

- **Topic** becomes a filter tab above the shelf (tabs are made automatically).
- **Notes:** a one-line takeaway (shown as a quote) and up to 3 notes. A link adds a "Get the book" button.
- **Spine colour (optional):** forest, terracotta, navy, mustard, plum, sage, oxblood, cream, teal, apricot or charcoal. Leave it empty and colours rotate automatically.

Spine height, width, style and number are set automatically, so the shelf always looks varied.

### Add a novel to the Fiction shelf
Below the bookcase is the Fiction shelf. As visitors scroll, it stays on screen and each novel in turn slides off the shelf, turns to show its cover, and your notes appear beside it (on phones, below it). The dots at the top and the spines themselves jump straight to a book. Use the **Fiction** tab: one row per novel.

- **Real cover (optional):** put a portrait image (about 600×900) in `images/books/` and type its file name. Without one, the site draws a cover in the colour you pick.
- **Notes:** keep them short (a takeaway and up to 2 notes) so the card fits on a phone screen.
- **How many:** every novel gets its own turn, and each adds about one screen of scrolling, so 4–8 favourites works best.

If a visitor has "Reduce motion" turned on in their device settings, the books swap in place without flying off the shelf. That's on purpose.

### Edit Experience & Education
In `life.html`, search for `EXPERIENCE & EDUCATION`. Jobs are `<li class="timeline-item">` blocks (newest first); education entries are `<li class="edu-card">` blocks. Every entry starts with a round logo badge: `<img class="timeline-logo" …>` for jobs, `<img class="edu-logo" …>` for education. Use a square logo file. If the logo needs white space around it inside the circle, add `logo-pad-sm` or `logo-pad-lg` to the class. Each logo is wrapped in `<a class="org-link" href="…">`, so clicking it opens that organization's website in a new tab; change the `href` (and the `title` / `aria-label` text) to send it somewhere else. No logo yet? Use an initials badge instead: `<span class="edu-logo edu-initials tint-apricot" aria-hidden="true">ABC</span>` (for a job, write `timeline-logo` instead of `edu-logo`).

### Finish the project cards (Work section)
Use the **Portfolio** tab: one row per card, in order. Cards 1–3 still hold the drafts built from your résume. For each, set the title, a 1–2 sentence description, tags (comma-separated) and the role line. Add a case-study link (PDF, Notion page, GitHub…) and the card becomes clickable with "View details"; leave it empty and it shows "Case study coming soon". For a new picture, put it in `images/` (16:10, e.g. 1600×1000 px) and type its file name and a short description. With an odd number of cards, the last one stretches across the full width.

### Edit the Notion templates section (Home page)
In `index.html`, search for `NOTION TEMPLATES`. It sits between Work and Contact and has its own "Get free templates" button, which opens your Notion Marketplace profile. To point it at one template instead, paste that template's link into the button's `href`. To change the picture, replace `images/project-notion-template.svg` (16:10).

### Add Medium articles (Publications page)
Use the **Articles** tab: one row per article (title, link, a one-line summary, a topic tag and the read time), newest first. While the tab is empty the page shows a "Coming soon" card linking to your Medium profile. With two or more articles, the white paper spans the top row and the articles sit three across below it.

### Add more logos to the strip
Save the logo as `images/logo-<name>.png` (or `.svg`) with a transparent background and no empty margins, then copy one of the company `<li class="logo">` lines in `index.html` and change the image and alt text. Set its height in `css/styles.css`, section 7 (e.g. `.logo-ul { --logo-h: 38px; }`). Logos show in gray and turn to color on hover. Check each organization's brand guidelines before using its logo. Each logo in the strip is a link to that organization's site: wrap a new logo in the same `<a class="org-link" …>` you see on the others.

### Testimonials (later)
Left out for now. When you have real quotes (with the person's permission), ask Claude to add a testimonials row under Recognition on the Life page.

## Customize the look

All colors live at the top of `css/styles.css` under `:root`:

```css
--bg: #FBF7F1;      /* cream background */
--sage: #4A7C59;    /* primary accent (buttons, links) */
--apricot: #E58A5C; /* playful accent (squiggle, numbers) */
--butter: #F3CF7A;  /* highlight (sun shape, contact button) */
```

Headings use **Fraunces**, body text uses **Inter**, and your name in the header and footer is written in **Parisienne**, a flowing script. All three come from Google Fonts. To try a different font for your name, change `--font-signature` in `css/styles.css` and the font link in the `<head>` of all 4 pages.

## Preview locally

```bash
python3 -m http.server 4321
```

Then open http://localhost:4321.

## Where the site lives

| Piece | Where | Notes |
|---|---|---|
| Website files | GitHub repository `nimishz/website` (public) | Each save becomes a new version there. The `content` and `tools` folders and this README are not published. |
| Hosting | GitHub Pages (free), set to publish with **GitHub Actions** | Settings → Pages. History of every publish: the repository's **Actions** tab. |
| Domain | Hostinger (nimishu.com, renews 20 Dec 2029) | DNS records: four `A` records for `@` → 185.199.108.153, .109.153, .110.153, .111.153 and a `CNAME` for `www` → `nimishz.github.io`. Don't change these, or the site goes offline. |
| Publishing key | `~/.ssh/nimishu_website_deploy` on this Mac | Lets this Mac update that one repository. It's listed in the repository under Settings → Deploy keys. |

- **Take the site offline:** Settings → Pages → Unpublish site in the repository.
- **New Mac:** copy the website folder and the `~/.ssh/nimishu_website_deploy` key files, then double-click `tools/Turn on auto-update.command`. Or ask Claude to set it up again with a fresh key.
- **HTTPS:** GitHub issues the certificate itself. "Enforce HTTPS" is ticked in Settings → Pages.
