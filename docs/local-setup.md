# Local setup

Checked on the owner's machine on 2026-12-21: Node 24.14.1, pnpm 12.3.4, PostgreSQL 16.4 listening on port 5432. Docker is not used (ADR 0002).

## 1. Install

```powershell
cd "C:\Users\User\Desktop\Fasdakleba"
pnpm install
```

## 2. Local database (once)

Create a least-privilege role (it owns only these two databases, it is not a superuser) and two databases: one for development, one for tests. Run this in `psql` as the Postgres administrator. Pick the password yourself, letters and digits only, and do not paste it anywhere except `.env`.

```powershell
psql -U postgres
```

```sql
CREATE ROLE fasdakleba WITH LOGIN PASSWORD 'pick-one-here';
CREATE DATABASE fasdakleba_dev  OWNER fasdakleba;
CREATE DATABASE fasdakleba_test OWNER fasdakleba;
\q
```

## 3. Environment file

```powershell
Copy-Item apps\api\.env.example apps\api\.env
```

Open `apps/api/.env` and replace `CHANGE_ME` in `DATABASE_URL` with the password you chose. `.env` is ignored by git.

## 4. Check it

```powershell
pnpm --filter @fasdakleba/api db:check   # proves the role and database work
pnpm --filter @fasdakleba/api db:migrate # creates the tables in the dev database
pnpm --filter @fasdakleba/api db:seed    # fake sample banks and cards (optional, safe to repeat)
pnpm --filter @fasdakleba/api dev         # starts the API on http://127.0.0.1:4000
```

Then open `http://127.0.0.1:4000/api/health` in a browser.
