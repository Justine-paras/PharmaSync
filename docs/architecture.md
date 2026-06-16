# architecture.md

# Architecture

Frontend

Next.js

TypeScript

Tailwind

shadcn

---

Backend

Supabase

Prisma

---

Storage

CSV Files

Reports

---

Auth

Supabase Auth

Roles

OWNER

STAFF

VIEWER

---

Data Flow

Browser

↓

API

↓

Database

↓

Dashboard

---

Import Flow

CSV

↓

Parser

↓

Validation

↓

Product Match

↓

FIFO

↓

Movement Logs

↓

Dashboard Refresh

---

Deployment

Frontend:
Vercel

Backend:
Supabase

Environment:

dev

staging

prod
