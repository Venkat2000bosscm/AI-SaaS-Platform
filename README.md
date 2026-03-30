# AI SaaS Platform

A production-ready full-stack AI chat platform built with Next.js 14, FastAPI, Clerk authentication, OpenAI streaming, PostgreSQL, and Stripe billing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Auth | Clerk v5 (JWT, webhooks) |
| Backend | FastAPI, Python 3.11+ |
| Database | PostgreSQL 15, SQLAlchemy (async), Alembic |
| AI | OpenAI API (GPT-4o-mini, streaming SSE) |
| Billing | Stripe Checkout + Webhooks |
| Deployment | Railway (backend), Vercel (frontend) |

---

## Project Structure

```
AI SaaS Platform/
├── docker-compose.yml          # Local PostgreSQL
├── frontend/                   # Next.js 14 App Router
│   ├── app/
│   │   ├── (auth)/             # Clerk sign-in / sign-up pages
│   │   ├── (dashboard)/        # Protected: dashboard, chat
│   │   ├── pricing/            # Stripe pricing page
│   │   ├── layout.tsx          # Root layout with ClerkProvider
│   │   └── page.tsx            # Public landing page
│   ├── components/
│   │   ├── ui/                 # Button, Card
│   │   ├── chat/               # ChatWindow, MessageBubble, ChatInput, ChatSidebar
│   │   ├── dashboard/          # StatsCard
│   │   └── pricing/            # PricingCard
│   ├── hooks/useChat.ts        # Chat state + SSE streaming logic
│   ├── lib/api.ts              # Axios instance
│   ├── types/index.ts          # Shared TypeScript types
│   └── middleware.ts           # Clerk route protection
│
└── backend/                    # FastAPI
    ├── app/
    │   ├── main.py             # App entrypoint, CORS, lifespan
    │   ├── config.py           # Pydantic settings
    │   ├── database.py         # Async SQLAlchemy engine + session
    │   ├── models/             # User, Chat, Message ORM models
    │   ├── schemas/            # Pydantic request/response schemas
    │   ├── routers/            # auth, chat, messages, stripe
    │   ├── services/           # openai_service, clerk_service, stripe_service
    │   └── middleware/auth.py  # JWT dependency (get_current_user)
    └── alembic/                # Database migrations
```

---

## Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [Python 3.11+](https://www.python.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local PostgreSQL)
- [Clerk account](https://clerk.com/) — free tier available
- [OpenAI API key](https://platform.openai.com/)
- [Stripe account](https://stripe.com/) — test mode is fine

---

## Local Development

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This starts a PostgreSQL 15 instance on `localhost:5432` with:
- **User:** `saas_user`
- **Password:** `saas_password`
- **Database:** `saas_db`

### 2. Backend Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and fill in all required values (see Environment Variables section)

# Start the server (tables are auto-created on first run)
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.
Interactive docs: `http://localhost:8000/docs`

#### Database Migrations (optional)

The app auto-creates tables on startup via SQLAlchemy. To use Alembic migrations instead:

```bash
cd backend

# Generate a new migration after model changes
alembic revision --autogenerate -m "describe your change"

# Apply migrations
alembic upgrade head

# Roll back one migration
alembic downgrade -1
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Edit .env.local and fill in all required values

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Environment Variables

### Backend — `backend/.env`

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (asyncpg driver) |
| `OPENAI_API_KEY` | Your OpenAI API key (`sk-...`) |
| `CLERK_SECRET_KEY` | Clerk secret key (`sk_...`) |
| `CLERK_JWKS_URL` | Clerk JWKS endpoint for JWT verification |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...` or `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (`whsec_...`) |
| `FRONTEND_URL` | Frontend origin for CORS (default: `http://localhost:3000`) |

**Example:**
```env
DATABASE_URL=postgresql+asyncpg://saas_user:saas_password@localhost:5432/saas_db
OPENAI_API_KEY=sk-...
CLERK_SECRET_KEY=sk_test_...
CLERK_JWKS_URL=https://your-app.clerk.accounts.dev/.well-known/jwks.json
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:3000
```

### Frontend — `frontend/.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key (`pk_...`) |
| `CLERK_SECRET_KEY` | Clerk secret key (server-side use) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in page path (default: `/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up page path (default: `/sign-up`) |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | Redirect after sign in (default: `/dashboard`) |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | Redirect after sign up (default: `/dashboard`) |
| `NEXT_PUBLIC_API_URL` | Backend base URL (default: `http://localhost:8000`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_...`) |

---

## Clerk Configuration

1. Create an application at [clerk.com](https://clerk.com/)
2. Copy your **Publishable Key** and **Secret Key** into the respective `.env` files
3. Find your JWKS URL in **Clerk Dashboard → API Keys → Advanced** — it looks like:
   ```
   https://<your-app>.clerk.accounts.dev/.well-known/jwks.json
   ```
4. Set up a webhook in **Clerk Dashboard → Webhooks → Add Endpoint**:
   - URL: `https://your-backend.com/api/webhooks/clerk`
   - Events: `user.created`, `user.deleted`

> **Production note:** Add [Svix](https://svix.com/) signature verification to `backend/app/routers/auth.py` before going live.

---

## Stripe Configuration

1. Get your API keys from [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
2. Create subscription products and copy the **Price IDs** into `backend/app/services/stripe_service.py`:

```python
PRICE_IDS: dict[str, str] = {
    "pro": "price_xxxxxxxxxxxxxxxxxxxxxxxx",        # replace
    "enterprise": "price_xxxxxxxxxxxxxxxxxxxxxxxx", # replace
}
```

3. Set up a webhook in **Stripe Dashboard → Developers → Webhooks → Add endpoint**:
   - URL: `https://your-backend.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.deleted`
4. Copy the **Signing Secret** (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`

### Testing Stripe locally

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:8000/api/stripe/webhook
```

---

## API Reference

All protected endpoints require `Authorization: Bearer <clerk_jwt>`.

### Chats

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/chats` | List all chats for the current user |
| `POST` | `/api/chats` | Create a new chat |
| `DELETE` | `/api/chats/{id}` | Delete a chat and its messages |
| `POST` | `/api/chats/{id}/messages` | Send a message (SSE streaming response) |
| `GET` | `/api/chats/{id}/messages` | Get message history |

### Stripe

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/stripe/create-checkout-session` | Create a Stripe Checkout session |
| `POST` | `/api/stripe/webhook` | Stripe webhook handler (no auth) |

### Auth / Webhooks

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/webhooks/clerk` | Clerk user lifecycle webhook (no auth) |
| `GET` | `/health` | Health check |

### Streaming Chat (SSE)

`POST /api/chats/{id}/messages` returns a `text/event-stream` response:

```
data: {"content": "Hello"}
data: {"content": " world"}
data: [DONE]
```

---

## Pricing Tiers

| Feature | Free | Pro ($19/mo) | Enterprise ($99/mo) |
|---|---|---|---|
| Messages/day | 10 | Unlimited | Unlimited |
| Model | GPT-3.5 Turbo | GPT-4o | GPT-4o + custom |
| Chat history | 7 days | Unlimited | Unlimited |
| Support | Community | Priority | Dedicated |
| API access | — | Yes | Yes |
| SSO / SAML | — | — | Yes |
| SLA | — | — | 99.9% |

---

## Deployment

### Backend → Railway

1. Push the `backend/` folder to a GitHub repository
2. Create a new Railway project and connect the repo
3. Add a **PostgreSQL** plugin — Railway auto-sets `DATABASE_URL`
4. Add all remaining environment variables in Railway's dashboard
5. Railway uses the included `Procfile`:
   ```
   web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```

### Frontend → Vercel

```bash
cd frontend
npx vercel --prod
```

Set all `NEXT_PUBLIC_*` and `CLERK_SECRET_KEY` variables in the Vercel project settings. Set `NEXT_PUBLIC_API_URL` to your Railway backend URL.

---

## Verification Checklist

- [ ] Sign up via Clerk → redirected to `/dashboard`
- [ ] Create a new chat → messages stream from OpenAI in real time
- [ ] Refresh the page → chat history persists from PostgreSQL
- [ ] Visit `/pricing` → Stripe Checkout opens
- [ ] Complete a test payment → `subscription_status` updates to `pro`
- [ ] Sign out → redirected to the landing page

---

## License

MIT
