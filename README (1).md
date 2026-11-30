# Vinay Cinematic Portfolio

A static, cinematic portfolio: animated home scene, About, Projects (read from Supabase) and Contact,
plus a private admin page (`control-room.html`) to add projects with an automatic website preview.

## Files

| File | Purpose |
|---|---|
| `index-hero-scene.html` | Home scene with intro animation and the About / Projects / Contact buttons |
| `about.html`, `projects.html`, `contact.html` | The other scenes (portrait parked on the left) |
| `control-room.html` | Private admin: login, project manager, add/edit, live URL preview |
| `config.js` | **The one file you edit**: text, social links, Supabase keys, effects |
| `vinay.css`, `vinay.js`, `assets.js` | Shared styles, scene engine, and your portrait images |
| `setup.sql` | Database, security rules and image bucket |
| `supabase/functions/site-preview/index.ts` | Backend function that fetches website title, image and screenshot |

Keep every file in the same folder (the `supabase/` folder is only for setup, you do not deploy it with the site).

## Setup (about 15 minutes)

### 1. Create the Supabase project
Create a project at supabase.com. Then copy two values from **Project Settings > API**: the **Project URL** and the **anon public key**.

### 2. Create your admin user
**Authentication > Users > Add user.** Use `vinayhosur2604@gmail.com` and a strong password. This is what you sign in with at `/control-room`.

### 3. Run the SQL
Open `setup.sql` and confirm the admin email in `public.is_portfolio_admin()` matches the user from step 2, then paste the whole file into **SQL Editor** and Run. Re-run it if the project table already exists; it recreates the admin policy safely.
This creates the `projects` table, makes only published projects public, lets only your email write, and creates the `project-images` bucket.

### 4. Edit `config.js`
- `SUPABASE.url` and `SUPABASE.anonKey`: the two values from step 1.
- `SOCIALS`: your GitHub, email, LinkedIn and Instagram profile URLs, plus your WhatsApp chat link (`https://wa.me/<countrycode><number>`). Icons and Contact buttons appear only for the ones you fill in.
- `ABOUT`: rewrite the three paragraphs in your own words.

The anon key is safe in the browser. Security comes from the rules in step 3. Never put the `service_role` key in any file here.

### 5. Enable automatic website screenshots (recommended)
The project image is optional. When you enter a live website URL in Control Room, the `site-preview` Edge Function automatically captures a screenshot and stores it in the public `project-images` bucket. Install the Supabase CLI, then from this folder:

```
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy site-preview
supabase secrets set ADMIN_EMAIL=vinayhosur2604@gmail.com
```

Configure ScreenshotOne's screenshot endpoint as a Supabase secret. Replace `YOUR_KEY` with your own ScreenshotOne API key; never put the real key in `config.js` or commit it:

```
supabase secrets set SCREENSHOT_API_URL='https://api.screenshotone.com/take?access_key=YOUR_KEY&url={url}&viewport_width=1280&viewport_height=800&format=jpg'
```

If the function or secret is not configured, Control Room explains the preview failure; you can still save projects without a thumbnail.

### 6. Test locally
Double-click `index-hero-scene.html`, or run `python -m http.server` in this folder and open `http://localhost:8000/index-hero-scene.html`.
The admin is at `/control-room.html`.

### 7. Deploy
Import this repository into Vercel and deploy it as a static site with the default settings; `vercel.json` routes the domain root to `index-hero-scene.html`. Nothing on the public pages links to `control-room.html`.

The Supabase `site-preview` Edge Function is hosted separately: deploy it with the Supabase CLI and configure its secrets in Supabase, not in Vercel. The browser only uses the Supabase publishable key in `config.js`.

## Adding a project
1. Open `/control-room`, sign in.
2. **Add project**. Paste the live URL; the preview loads in the browser frame.
3. Fill in name, GitHub URL, description, tech stack (comma separated), category.
4. The screenshot is fetched automatically from the live URL. A thumbnail is optional; you can replace it with a custom upload or remove it.
5. **Save as draft** or **Publish**. Published projects appear on the Projects page right away.

## Troubleshooting
- **Projects page says it could not load:** check the URL and anon key in `config.js`, that you ran the SQL, and that at least one project is published.
- **Admin sign-in fails:** the user must exist in Authentication > Users, and its email must match the email in `setup.sql`.
- **Save fails with a permission error:** rerun `setup.sql` after confirming the admin email matches the signed-in Supabase account.
- **Preview fails:** check that `site-preview` is deployed, `ADMIN_EMAIL` matches the SQL admin, `SCREENSHOT_API_URL` is set, and the `project-images` bucket exists. The image is optional, so you can still save the project.
- **Different column names in an existing table:** change the first name in each list under `SUPABASE.fields` in `config.js` (the admin writes to the first name in each list).
- **Page looks unstyled or fonts missing:** the pages load Google Fonts and GSAP from the internet.
