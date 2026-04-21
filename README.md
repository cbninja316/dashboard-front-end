# Tenant Frontend — Next.js Dashboard

Generic multi-tenant dashboard frontend. Each client website is a separate deployment of this app with its own `TENANT_ID` env variable.

## Stack
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- js-cookie (auth token storage)

## Pages
- `/login` — Sign in
- `/schedule` — Today's & future appointments (main dashboard)
- `/customize` — Tenant settings (colors, nav, etc.)
- `/blogs` — Blog management (placeholder)
- `/admin` — Super admin: manage all tenants & members

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_TENANT_ID=<your-tenant-guid-from-the-db>
```

To get the Tenant ID, either:
- Check your DB: `SELECT Id, Slug FROM Tenants`
- Or call `GET /api/admin/tenants` with your super admin token

### 3. Run dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Log in
Use the account you registered via the API. If you set `IsSuperAdmin = 1`, you'll see the Admin link in the user menu.

---

## Deploying a second client site on Vercel

1. Import this same repo into a new Vercel project
2. Set different env variables:
   ```
   NEXT_PUBLIC_TENANT_ID=<different-tenant-guid>
   NEXT_PUBLIC_API_URL=https://your-api.azurewebsites.net
   ```
3. Deploy — completely independent site, same codebase, different data

---

## Project Structure

```
src/
├── app/
│   ├── login/           # Login page
│   ├── schedule/        # Main schedule dashboard
│   ├── customize/       # Tenant settings
│   ├── blogs/           # Blog management
│   └── admin/           # Super admin dashboard
│       └── tenants/
│           └── [tenantId]/  # Tenant member management
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx        # Top nav with active tab highlighting
│   │   └── ProtectedLayout.tsx  # Auth guard
│   └── schedule/
│       ├── GuestRow.tsx      # Table row for each appointment
│       └── GuestModal.tsx    # Add/edit appointment modal
└── lib/
    ├── api/
    │   └── client.ts     # All API calls (auth, schedule, settings, admin)
    ├── hooks/
    │   └── useAuth.tsx   # Auth context + login/logout
    └── types/
        └── index.ts      # All shared TypeScript types
```
