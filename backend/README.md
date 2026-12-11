# Crown Carbon Brush — FastAPI Backend

This backend handles:
1. **Dynamic Site & Product Media** (`GET /api/media`, `POST /api/media/upload`, `DELETE /api/media/{id}`)
   - Image metadata (`section`, `slot_key`, `alt_text`, `public_url`) is stored in SQLite (local dev) or PostgreSQL (production).
   - Image files are stored on disk (`uploads/`) or S3 / Cloudflare R2 (`STORAGE_BACKEND=s3`) — never as heavy BLOBs inside SQL tables.
   - On first startup, existing images from `../public/product-imgs` and `../public/assets/carbon_image` are automatically seeded into `media_assets`.
2. **Contact Inquiry Form** (`POST /api/inquiries`, `GET /api/inquiries`)
   - Validates input with Pydantic (`EmailStr`, length & non-blank checks).
   - Saves every inquiry to the `inquiries` database table immediately.
   - Sends company notification + customer auto-reply in a background task if `SMTP_USER` and `SMTP_PASS` are configured.

## Quick Start

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open interactive API docs at: `http://localhost:8000/docs`

## Uploading / Replacing Product Images

Use `POST /api/media/upload` with header `X-Admin-Key: <ADMIN_API_KEY>`:

```bash
curl -X POST http://localhost:8000/api/media/upload \
  -H "X-Admin-Key: change-this-admin-key" \
  -F "section=product" \
  -F "slot_key=carbon-brushes" \
  -F "title=Carbon Brush" \
  -F "alt_text=Industrial electrographitic carbon brush" \
  -F "sort_order=1" \
  -F "file=@../public/product-imgs/carbon_brush.png"
```

Supported slots:
- `section=product`: `carbon-brushes`, `brush-holders`, `slip-rings`, `springs`
- `section=hero`: `hero-1`, `hero-2`, `hero-3`
- `section=about`: `about-main`

## Production Setup (PostgreSQL + Cloudflare R2 / AWS S3)

1. Set `DATABASE_URL=postgresql+psycopg://user:password@host:5432/crown_carbon`
2. Set `STORAGE_BACKEND=s3` along with `S3_BUCKET`, `S3_ENDPOINT_URL`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and `S3_PUBLIC_BASE_URL`
3. Set a strong `ADMIN_API_KEY` and configure `CORS_ORIGINS` + `PUBLIC_BASE_URL`
4. Set `NEXT_PUBLIC_API_URL=https://api.yourdomain.com` on the Next.js frontend

## Free-tier rollout with Vercel, Render and Supabase

Vercel builds the Next.js site. The repository's render.yaml deploys the API
on Render Free. Supabase Free stores order records in PostgreSQL and uploaded
photos in Storage. Render's local filesystem is temporary.

1. In a dedicated Supabase Free project, create a public Storage bucket named
   crown-photos. In Connect, copy the PostgreSQL **session pooler** URL (port
   5432). Use your database password, URL-encoded, and require SSL. The API
   creates tables in crown_workshop, a private schema outside the default Data
   API. Keep that schema out of the exposed schemas list.
2. In Supabase Storage S3 settings, enable S3 access, generate credentials,
   and copy the endpoint and region. These credentials belong on the API host.
3. In Render, create a Blueprint from this repository's working branch. Select
   the Free plan. For DATABASE_URL enter the pooler URL. For S3_REGION,
   S3_ENDPOINT_URL, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY use the Supabase
   Storage values. Set S3_PUBLIC_BASE_URL to
   https://PROJECT_REF.supabase.co/storage/v1/object/public/crown-photos.
   Use the generated ADMIN_API_KEY as the owner password.
4. Verify /api/health and /api/past-orders on the HTTPS Render service. With
   NEXT_PUBLIC_API_URL unset, Vercel builds use /workshop. The rewrite in
   vercel.json forwards /workshop/api/* to the Crown Carbon Render service.
   This works on branch previews and the custom domain. If the service moves,
   update that destination. A direct NEXT_PUBLIC_API_URL override requires
   adding the frontend origin to CORS_ORIGINS and rebuilding the frontend.
5. Sign into /admin on the preview and check a draft brush upload. Past
   orders publish immediately. Use real order data when connected to production.
   The local sample, local database, credentials and uploads are excluded from Git.
6. Merge the tested working branch into the Vercel Production Branch, then
   track main for subsequent Render deployments.

Quote requests are saved before email delivery. On Render Free set
`QUOTE_MAIL_URL=https://crowncarbonbrush.in/api/quote-mail` and a private
`QUOTE_MAIL_TOKEN`. In the Vercel Production environment set the same
`QUOTE_MAIL_TOKEN`, `ZOHO_SMTP_HOST` (the outgoing server listed in Zoho Mail),
and `ZOHO_SMTP_PASSWORD` (an app password for saad@crowncarbonbrush.in).
Redeploy Vercel after saving both Zoho settings. Until both are present, the
relay uses its existing EMAIL_USER / EMAIL_PASS credentials. On Render, any
COMPANY_EMAIL override must point to saad@crowncarbonbrush.in.
The database tracks acceptance for the customer and workshop separately. To recover one missing customer copy,
use the authenticated `POST /api/admin/inquiries/{id}/confirmation` endpoint.

Free services have quotas and may sleep or pause during inactivity. Back up
your order data and photos. See the providers' current Free plan terms.
