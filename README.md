# Daily Dew 🌿 — "Your glow, made simple."

A full storefront for Daily Dew (natural skincare, body treats & self-care), built with:

- **Backend & API:** Django + Django REST Framework (PostgreSQL)
- **Store Manager (friendly admin dashboard):** React — this is what your non-technical admin uses day to day
- **Storefront (end users):** React (Vite)
- **Ordering:** Add to Cart → Checkout via WhatsApp (payment APIs like MoMo/Airtel/Card can be plugged in later)
- **Runs entirely in Docker** via `docker-compose`

---

## 1. What you get

There are now **three** apps working together:

| App | Who it's for | URL |
|---|---|---|
| **Storefront** | Your customers | http://localhost:3000 |
| **Store Manager** (friendly dashboard) | Your admin (non-technical) | http://localhost:4000 |
| **Django Admin** (technical/IT only) | You or a developer, for advanced setup | http://localhost:8000/admin |

### Store Manager (the friendly dashboard your admin will actually use)

This looks and feels like a normal, simple business dashboard — no technical jargon, no database terms. From here your admin can, without any IT knowledge:

- **See a Dashboard** with quick stats: total products, what's low on stock, what's out of stock, how many categories exist.
- **Manage Categories**: add a category (with a photo), expand it to see and manage its sub-categories, edit or delete either — with a friendly, plain-language warning if a category can't be deleted because it still has products in it.
- **Manage Products**: a searchable list of every product with a photo, price, stock and status at a glance. Adding or editing a product is one simple form: name, description, pick a category (sub-category options update automatically), price & currency, where it's from, how many are in stock, a main photo, extra photos, and two simple on/off switches — "Show to customers" and "Feature on home page".
- **Store Settings**: one screen to update the WhatsApp number, tagline, contact details, social links, and simple on/off switches for MTN Mobile Money, Airtel Money, and Visa/Mastercard (left off until those APIs are ready — customers see "coming soon" until then).

Every delete asks for confirmation in plain language, and every save shows a clear success or error message — never a technical error code.

### Django Admin (technical, optional)

The raw Django admin at `/admin` still exists underneath everything, for you or a developer to use for advanced tasks (like creating additional Store Manager logins, or deep troubleshooting). Your day-to-day admin never needs to open this.

### Customer storefront

Where visitors:
- Browse categories → sub-categories → products
- Add products to a cart (saved in their browser)
- Checkout — this opens **WhatsApp** with a pre-filled message listing their cart items, so you continue the sale and take payment there while other payment gateways are still being integrated
- Or tap "Order Now" on any single product to jump straight into WhatsApp about that item
- A floating WhatsApp bubble is always available for questions

---

## 2. Prerequisites

- **Docker Desktop** installed and running on your computer (you said you already have this ✅)
- That's it — Docker will handle Python, Node, PostgreSQL, etc. for you.

---

## 3. First-time setup

1. Unzip this project anywhere on your computer.
2. Open a terminal in the project's root folder (the one with `docker-compose.yml`).
3. A ready-to-use `.env` file is already included with working defaults so you can start immediately. **Before going live**, open `.env` and change:
   - `DJANGO_SECRET_KEY` (any long random string)
   - `POSTGRES_PASSWORD`
   - `DJANGO_SUPERUSER_PASSWORD` (this is your admin login password)
   - `VITE_API_BASE_URL` — once you deploy to a real server, set this to `https://api.dailydew.rw/api` (or wherever your backend will live), then rebuild the frontend.
4. From the project root, run:

   ```bash
   docker compose up --build
   ```

   First run will take a few minutes (downloading images, installing dependencies, building the frontend). Subsequent runs are much faster with `docker compose up`.

5. Once it's running:
   - **Storefront (what customers see):** http://localhost:3000
   - **Store Manager (friendly dashboard for your admin):** http://localhost:4000
     - Username: `admin` (or whatever you set in `.env`)
     - Password: whatever you set as `DJANGO_SUPERUSER_PASSWORD`
   - **Django Admin (technical, optional):** http://localhost:8000/admin — same login

The app auto-creates your admin user and seeds starter categories (Skincare, Body Care, Self Care, Hair Care with sub-categories) the first time it starts, plus your Site Settings pre-filled with:
- Tagline: *Your glow, made simple.*
- Email: `info@dailydew.rw`
- Phone / WhatsApp: `+250790137327`

You can edit or delete any of the seeded categories in the admin panel.

---

## 4. Day-to-day usage (as the shop owner or your admin)

1. Go to **http://localhost:4000** — this is the Store Manager dashboard, built for someone with no IT background.
2. Log in with the username/password from your `.env` file.
3. **Categories** → click "+ Add Category" to create one (e.g. "Skincare"). Click any category to expand it and add sub-categories (e.g. "Serums", "Cleansers") inside it.
4. **Products** → click "+ Add New Product":
   - Fill in the name, description, choose the Category (the Sub-category list updates automatically)
   - Set price, currency, where it's from, and how many are in stock
   - Upload a main photo and, optionally, extra photos
   - Leave "Show this product to customers now" checked so it appears on the storefront immediately
5. **Store Settings** → update your WhatsApp number, contact details, tagline, and payment-method switches whenever needed. This one screen controls the number customers are routed to at checkout.

Every action shows a clear confirmation or error message in plain language — nothing technical to decode.

---

## 5. How the WhatsApp checkout works

- A customer adds products to their cart (stored in their browser).
- On the Cart page, they tap **"Checkout via WhatsApp"**.
- This builds a `wa.me` link containing a pre-written message listing every product, quantity, and subtotal, and opens it in a new tab/WhatsApp app.
- You continue the conversation (confirm order, share payment details, arrange delivery) directly in WhatsApp.
- Once you get access to MTN MoMo, Airtel Money, or a card gateway (Visa/Mastercard via a processor like Flutterwave, DPO, or Stripe), those can be added as extra checkout options alongside WhatsApp — the Site Settings model already has on/off toggles (`momo_enabled`, `airtel_enabled`, `card_enabled`) ready for that, and the footer already shows them as "coming soon" today.

---

## 6. Project structure

```
dailydew/
├── docker-compose.yml
├── .env                  # your local config (edit this)
├── backend/              # Django + DRF — API for both storefront and dashboard
│   ├── dailydew/         # settings, urls
│   ├── shop/
│   │   ├── models.py             # Category, SubCategory, Product, SiteSettings
│   │   ├── views.py / urls.py    # public read-only API (used by the storefront)
│   │   ├── admin_views.py / admin_urls.py   # authenticated CRUD API (used by the dashboard)
│   │   └── admin.py              # Django's own technical admin (optional, /admin)
│   └── entrypoint.sh     # runs migrations, seeds data, creates admin user, starts server
├── admin/                # React "Store Manager" dashboard — friendly, non-technical UI
│   └── src/
│       ├── pages/        # Login, Dashboard, Categories, Products, ProductForm, Settings
│       ├── components/   # Sidebar, ImageInput, ConfirmDialog
│       └── context/      # AuthContext (login/token), ToastContext (success/error messages)
└── frontend/             # React (Vite) storefront
    └── src/
        ├── pages/        # Home, Shop, ProductDetail, Cart, Contact
        ├── components/   # Header, Footer, ProductCard, WhatsAppFloat
        └── context/      # CartContext (cart state + WhatsApp link builder)
```

---

## 7. Common commands

```bash
# Start everything (rebuild if you changed code)
docker compose up --build

# Start in the background
docker compose up -d

# Stop everything
docker compose down

# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f admin

# Create an additional admin user manually
docker compose exec backend python manage.py createsuperuser

# Re-run the starter-data seed (safe to run again, won't duplicate)
docker compose exec backend python manage.py seed_data
```

---

## 8. Going live on dailydew.rw

When you buy the domain and are ready to deploy to a real server:

1. Point `dailydew.rw` (storefront), `manage.dailydew.rw` (Store Manager dashboard), and `api.dailydew.rw` (backend) at your server.
2. Set `VITE_API_BASE_URL=https://api.dailydew.rw/api` in `.env`, then `docker compose up --build` (this rebuilds both the storefront and the dashboard with the right API address).
3. Set `DJANGO_DEBUG=False`, real `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS` to your real domains (including the dashboard's domain).
4. Put the whole stack behind HTTPS (e.g. using a reverse proxy like Caddy or Nginx + Let's Encrypt, or a platform like a VPS with Traefik).
5. Swap in real payment integrations (MoMo, Airtel, Card) when their APIs/merchant accounts are ready — the Store Settings screen and footer are already wired for this.
6. Only share the Store Manager link/login with people who should be able to edit your store — treat it like any other admin password.

Enjoy building Daily Dew — your glow, made simple. 🌿
