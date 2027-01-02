# Admin Subdomain + Cloudflare Access (Zero Trust) Setup

This codebase is now wired to isolate `/admin` and `/api/admin/*` onto a dedicated subdomain (e.g. `desk.sahityaniketan.org`) behind **Cloudflare Access** — while returning **`404 Not Found`** on the public site.

> Local dev (`localhost:3000/admin`) continues to work automatically so you never lock yourself out.

---

## 1. Add the Admin Subdomain in Vercel
1. Open **Vercel → Project → Settings → Domains**.
2. Add your private subdomain, e.g. **`desk.sahityaniketan.org`** (pointing to the same project).
3. In **Cloudflare DNS**, add the CNAME record Vercel shows for `desk` and keep **Proxy status = Proxied (orange cloud)** so all traffic passes through Cloudflare's edge.

## 2. Create the Cloudflare Access Application (Free Tier — up to 50 users)
1. Open **Cloudflare Dashboard → Zero Trust → Access → Applications → Add an application**.
2. Choose **Self-hosted**.
3. Set:
   - **Application name:** `Sahitya Niketan Admin Desk`
   - **Subdomain:** `desk` · **Domain:** `sahityaniketan.org`
   - **Session duration:** `24 hours` (or shorter if preferred)
4. Add an **Allow Policy**:
   - **Policy name:** `Librarian & Trustees`
   - **Action:** `Allow`
   - **Include → Emails:** add the exact email addresses of your librarian and trustees (or use Google Workspace SSO / One-Time PIN).
5. Save and copy:
   - Your **Team Domain** (e.g. `your-team.cloudflareaccess.com`)
   - The application's **Application Audience (AUD) Tag**

## 3. Set Production Environment Variables in Vercel
In **Vercel → Settings → Environment Variables** (Production), add:

| Variable | Example Value | Purpose |
|---|---|---|
| `ADMIN_HOST` | `desk.sahityaniketan.org` | Blocks `/admin` and `/api/admin/*` with **404** on all other domains (including `sahityaniketan.org` and `*.vercel.app`). Sends `/` on `desk.` straight to `/admin`. |
| `CF_ACCESS_TEAM_DOMAIN` | `your-team.cloudflareaccess.com` | Cloudflare Zero Trust team domain used to fetch Cloudflare's public signing certs (JWKS). |
| `CF_ACCESS_AUD` | `<your-aud-tag>` | Cryptographically verifies every `Cf-Access-Jwt-Assertion` header (RS256) in both `proxy.ts` and `requireAdmin()`. |
| `CF_ACCESS_ALLOWED_EMAILS` | `librarian@...,trustee@...` | *(Optional extra lock)* Rejects valid Cloudflare tokens unless the email also appears here. |

Trigger a **Redeploy** after adding those variables.

## 4. Verify It Works
1. Visit `https://sahityaniketan.org/admin` → must return **`404 Not Found`**.
2. Visit `https://sahityaniketan.org/api/admin/session` → must return **`404 Not Found`**.
3. Visit `https://desk.sahityaniketan.org` in an incognito window → must show the **Cloudflare Access** email/PIN gate *before* your app's login screen ever loads.
4. Confirm `/robots.txt` no longer lists `/admin` or `/api/*`.

## 5. Update the Android Admin App (After DNS Is Live)
Once `desk.sahityaniketan.org` is live, update `ADMIN_URL` in:
`android-admin/app/src/main/java/org/sahityaniketan/admin/MainActivity.java`
from `https://sahityaniketan.vercel.app/admin` to `https://desk.sahityaniketan.org/admin`, and rebuild the APK.

## Good to Know
- **Defense in depth:** Even if someone guessed a Server Action endpoint on the public site, `requireAdmin()` verifies the Cloudflare Access JWT + Supabase session + active `admin_users` DB row.
- **Inline Word-style editing:** Inline editing uses admin server actions, so once `CF_ACCESS_*` is enabled in production, open the live site edit bar from `desk.sahityaniketan.org` (or locally in dev).
- **Recommended companion hardening:** Also enable MFA (2FA) on Cloudflare, Vercel, GitHub, and Supabase accounts, and run `supabase/migrations/20261229_admin_security_hardening.sql` in Supabase.
