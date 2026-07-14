# DRF + React Demo

A minimal, working proof of concept for the architecture described in the blog post:
Django + DRF backend, JWT authentication, CORS, and a decoupled React frontend
consuming it over `fetch()`.

Tested end-to-end (register → login → create → list) before packaging — this runs as-is.

## What's inside

```
backend/            Django + DRF API
  config/            settings, root urls, JWT + CORS config
  accounts/          user registration endpoint
  products/          Product model, serializer, ViewSet (scoped per user)
frontend/            React (Vite) SPA
  src/api.js          fetch wrapper: register/login/refresh/CRUD
  src/AuthForm.jsx     login + register form
  src/ProductList.jsx  list/create/delete products
  src/App.jsx          switches between auth and product views
```

## Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python manage.py migrate
python manage.py runserver 8000
```

API will be live at `http://127.0.0.1:8000/api/`.

### Endpoints

| Method | Path                     | Auth required | Purpose                     |
|--------|--------------------------|----------------|------------------------------|
| POST   | `/api/auth/register/`    | no             | create a user                |
| POST   | `/api/auth/login/`       | no             | get access + refresh tokens  |
| POST   | `/api/auth/refresh/`     | no (needs refresh token) | get a new access token |
| GET    | `/api/products/`         | yes            | list your products           |
| POST   | `/api/products/`         | yes            | create a product              |
| GET    | `/api/products/{id}/`    | yes            | retrieve one                  |
| PATCH  | `/api/products/{id}/`    | yes            | partial update                |
| PUT    | `/api/products/{id}/`    | yes            | full update                   |
| DELETE | `/api/products/{id}/`    | yes            | delete                        |

Products are scoped by `owner=request.user` in `ProductViewSet.get_queryset()` —
each user only ever sees their own data. This is the same pattern you'd extend
for multi-tenant filtering.

### Quick manual test with curl

```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"edu","email":"edu@example.com","password":"supersecret123"}'

curl -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"edu","password":"supersecret123"}'
# copy the "access" token from the response

curl -X POST http://127.0.0.1:8000/api/products/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"name":"Notebook Dell","price":"3499.90","stock":12}'

curl http://127.0.0.1:8000/api/products/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Register a user, log in, and you'll land on the
products screen — add and delete products, all going through the DRF API.

The `CORS_ALLOWED_ORIGINS` in `backend/config/settings.py` already includes
`http://localhost:5173`, so this works out of the box with no extra config.

## Notes on taking this further

- **Token storage**: this demo stores JWTs in `localStorage` for simplicity.
  For production, consider an httpOnly cookie for the refresh token to reduce
  XSS exposure.
- **Multi-tenant**: the `owner` FK on `Product` is the seed of the pattern you'd
  use for DGTAX-style multi-tenant filtering — same idea, just add a `Tenant`
  FK and filter by both.
- **Swap the frontend**: nothing in `backend/` is React-specific. Point Vue or
  Angular at the same endpoints with the same request/response contract and it
  works unchanged — that's the whole point of the decoupled architecture.
- **Deploying**: Django side needs `DEBUG=False`, a real `SECRET_KEY` from env,
  `ALLOWED_HOSTS` set, and swap SQLite for Postgres. Frontend just needs
  `npm run build` and any static host (Vercel, Netlify, S3+CloudFront, etc).
