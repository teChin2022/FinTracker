# FinTracker

FinTracker is a full-stack personal finance dashboard built with Next.js, Tailwind CSS, shadcn/ui, and an Express backend that persists data to Supabase. It provides an opinionated starting point for managing budgets, transactions, categories, and user profiles across a modern finance workflow.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui components, Recharts
- **Backend:** Node.js, Express, TypeScript, Zod for validation
- **Database:** Supabase (PostgreSQL) with the schema outlined below

## Getting Started

### Prerequisites

- Node.js 18+
- npm 8+
- A Supabase project with service-role credentials

### Installation

1. Install dependencies for both workspaces:

   ```bash
   npm install
   ```

2. Duplicate environment variable templates and provide your own values.

   ```bash
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```

   Required variables:

   - `apps/backend/.env`
     - `SUPABASE_URL` – Base URL of your Supabase project
     - `SUPABASE_SERVICE_ROLE_KEY` – Service role key with table access
     - `JWT_SECRET` – Used for any additional auth layer you may add
     - `PORT` – Port for the backend server (default: `4000`)
   - `apps/frontend/.env`
     - `NEXT_PUBLIC_API_BASE_URL` – Base URL for the Express API (default: `http://localhost:4000/api`)

### Running the Development Servers

Start the backend API:

```bash
npm run dev:backend
```

Run the Next.js app:

```bash
npm run dev:frontend
```

The frontend expects the API to be reachable at the URL defined in `NEXT_PUBLIC_API_BASE_URL`.

### Building for Production

```bash
npm run build:backend
npm run build:frontend
```

## Application Overview

The frontend ships with dedicated pages for:

- **Dashboard:** High-level KPIs, spending distribution chart, budgets, and recent transactions.
- **Transactions:** CRUD operations for income/expense records with category linking and filtering.
- **Categories:** Manage income and expense groupings with colors and optional icons.
- **Budgets:** Track category budgets per month/year and monitor progress.
- **Profile:** Update user profile information synced with Supabase.
- **Authentication (Sign In / Sign Up):** Basic credential flows that delegate to the Express API.

All data mutations are routed through the backend API before reaching Supabase.

## API Surface

The Express backend exposes the following REST endpoints under `/api`:

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/auth/register` | Create a new Supabase auth user. |
| `POST` | `/auth/login` | Authenticate against Supabase and return a session. |
| `GET` | `/categories?userId={uuid}` | List categories for a user. |
| `POST` | `/categories` | Create a category. |
| `PATCH` | `/categories/:id` | Update a category. |
| `DELETE` | `/categories/:id` | Delete a category. |
| `GET` | `/transactions?userId={uuid}` | List transactions with category joins. |
| `GET` | `/transactions/summary?userId={uuid}` | Aggregate totals and per-category spending. |
| `POST` | `/transactions` | Create a transaction. |
| `PATCH` | `/transactions/:id` | Update a transaction. |
| `DELETE` | `/transactions/:id` | Delete a transaction. |
| `GET` | `/budgets?userId={uuid}` | List budgets with category joins. |
| `POST` | `/budgets` | Create a budget entry. |
| `PATCH` | `/budgets/:id` | Update a budget. |
| `DELETE` | `/budgets/:id` | Delete a budget. |
| `GET` | `/profiles?userId={uuid}` | Fetch profile details. |
| `POST` | `/profiles` | Upsert profile data. |

Each handler validates payloads with Zod before hitting Supabase.

## Supabase Schema

Use the following SQL to provision the required tables:

```sql
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  color text,
  icon text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  amount numeric not null,
  note text,
  type text not null check (type in ('income', 'expense')),
  date date not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  amount numeric not null,
  month int not null,
  year int not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  email text,
  bio text,
  preferred_language text,
  line_notify_token text,
  line_notification_freq text,
  line_notify_recipient text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

You can augment this schema with additional indexes or triggers as needed for your workload.

## Folder Structure

```
FinTracker/
├── apps
│   ├── backend
│   │   ├── src
│   │   │   ├── controllers
│   │   │   ├── middleware
│   │   │   ├── routes
│   │   │   ├── services
│   │   │   └── utils
│   │   └── package.json
│   └── frontend
│       ├── app
│       ├── components
│       ├── lib
│       └── package.json
├── package.json
└── README.md
```

## Extending the Project

- Replace the placeholder authentication UI with your preferred provider (Magic Link, OAuth, etc.).
- Harden API endpoints with authorization middleware that validates JWTs from the Supabase session.
- Implement optimistic UI updates with SWR or React Query.
- Integrate real Supabase storage for avatar uploads.

Contributions and customizations are welcome—FinTracker is intended as a foundation for rich personal finance applications.
