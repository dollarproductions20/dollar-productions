# Put Dollar Productions online (free) in ~20 minutes

You need **one free account: GitHub**. That's it. GitHub stores the site, hosts it,
and the admin panel saves your edits straight into it.

---

## Step 1 · Make the repo (3 min)
1. Sign up / log in at **github.com**.
2. Top right **+** → **New repository**.
3. Name: `dollar-productions` · choose **Public** · click **Create repository**.

## Step 2 · Upload the site (3 min)
1. Unzip `dollar-productions-site.zip` on your computer.
2. On the new repo page click **uploading an existing file**.
3. Open the unzipped folder, select **everything inside it** (index.html, app.js, admin, content, images…) and drag it onto the page.
4. Click **Commit changes**.

## Step 3 · Tell the admin panel where it lives (1 min)
1. In the repo, open `admin/config.yml` → click the ✏️ pencil.
2. Change `YOUR-GITHUB-USERNAME` to your GitHub username. Example: `repo: suju123/dollar-productions`
3. **Commit changes**.

## Step 4 · Switch the website on (2 min)
1. Repo → **Settings** → **Pages** (left menu).
2. Source: **Deploy from a branch** · Branch: **main** · folder **/ (root)** → **Save**.
3. Wait ~1 minute, refresh. Your site is at **`https://YOUR-USERNAME.github.io/dollar-productions/`** 🎉

## Step 5 · Make your admin key (3 min, once a year)
1. github.com → your photo (top right) → **Settings** → **Developer settings** (bottom left)
   → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name: `dollar cms` · Expiration: **1 year** (custom).
3. Repository access: **Only select repositories** → pick `dollar-productions`.
4. Permissions → Repository permissions → **Contents: Read and write**.
5. **Generate token** → copy it (starts with `github_pat_`). Treat it like a password. Don't paste it anywhere except your admin panel.

## Step 6 · Edit your site 🎬
1. Open **`https://YOUR-USERNAME.github.io/dollar-productions/admin/`**
2. Click **Sign In Using Access Token** → paste the key.
3. You'll see four sections:

| Section | What you change there |
|---|---|
| **Journal** | Add / edit / hide blog posts (with photos) |
| **Gallery** | Collections like Chai and Rain: add photos + captions, reorder by dragging |
| **Services** | Your service list |
| **Site text & contact** | Home headline, prices, about, portrait, email, Instagram, contact form |

4. Edit → **Save**. The live site updates in about a minute. Hard-refresh (Ctrl+Shift+R) if you're impatient. You are.

Uploaded photos are shrunk automatically to web size (max 2400 px, WebP), so drop
the full-size camera JPEGs in without worrying.

---

## Optional extras (do them whenever)

**Contact form that actually emails you** · Sign up free at **formspree.io** → New form →
copy the link (`https://formspree.io/f/abcd1234`) → admin → *Site text & contact* →
*Contact form address* → paste → Save. Until then the form opens the visitor's email app.

**Own domain (dollarproductions.in)** · Buy the domain anywhere → repo **Settings → Pages →
Custom domain** → type it → follow the DNS lines GitHub shows you.

**Prefer Vercel / Cloudflare / Firebase?** The site is plain files with no build step, so any of them works:
- **Cloudflare Pages** (free, business use allowed): dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git → pick the repo → Framework *None*, build command empty, output `/` → Deploy.
- **Vercel**: vercel.com → sign in with GitHub → Add New Project → import the repo → Framework *Other* → Deploy. Heads-up: Vercel's free *Hobby* plan is meant for non-commercial sites, so for a paid studio site Cloudflare or GitHub Pages is the safer free pick.
- **Firebase Hosting**: needs the command line (`firebase init hosting` → `firebase deploy`). Skip unless you love terminals.
The admin panel works the same on all of them (`yoursite/admin/`).

---

## If something looks off
- **Site shows "Loading problem"**: a content file got broken. Open the admin and re-save, or check the repo's latest commit.
- **Admin says token invalid**: the key expired or lacks *Contents: Read and write*. Make a new one (Step 5).
- **Changes not showing**: wait 1–2 min, then Ctrl+Shift+R. Repo → **Actions** tab shows the publish progress.
- **Want to preview on your own computer**: in the unzipped folder run `python -m http.server` and open `http://localhost:8000` (double-clicking index.html won't load the content).
