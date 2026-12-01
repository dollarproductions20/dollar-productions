# Dollar Productions website

Static site (no build step) + [Sveltia CMS](https://sveltiacms.app) admin at `/admin`.

- `index.html`, `app.js` · the v3 minimal gallery design; renders everything from `content/*.json`
- `content/` · all words and photo lists (edited via the admin panel)
- `images/uploads/` · photos uploaded through the admin (auto-converted to WebP, max 2400 px)
- `admin/config.yml` · CMS fields; set `backend.repo` to `your-username/dollar-productions`

Setup steps for humans: see **SETUP-GUIDE.md**.
