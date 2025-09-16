# 🏡 Buyer Lead Intake App

A mini CRM-style app to **capture, list, and manage buyer leads**.  
Built with **Next.js (App Router)**, **TypeScript**, **Drizzle ORM + Postgres**, and **Zod**.

---

## 🚀 Features

- Add / Edit buyer leads
- Validation with **Zod** (client + server)
- Demo Auth & Ownership (only owner can edit)
- Buyer History (last 5 changes)
- Search & Filters (city, propertyType, status, timeline)
- CSV Import / Export with validation (transactional import, row-level errors)
- Pagination (10 per page, newest first)
- Unit test for schema validation (Vitest)

---

## 📦 Tech Stack

- Next.js (App Router)
- TypeScript
- Drizzle ORM + Postgres
- Zod
- Vitest
- TailwindCSS

---

## 🛠 Setup

```bash
git clone <your-repo-url>
cd my-app
npm install
Create a .env file:

env:
DATABASE_URL=your_postgres_url


bash:
npm run dev

🔑 Demo Login
Visit /login

Login as Alice or Bob

Session is handled via cookie + localStorage (demo only)
```
