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

## 5. The mobile app on your iPhone (Expo Go)

1. Install Expo Go from the App Store and keep it updated. It must support the app's Expo SDK (SDK 58 now).
2. Make a free Expo account. Run `npx expo login` in `apps/mobile`, and sign in to the same account inside Expo Go. Without this, Expo Go shows "not signed in to Expo Go".
3. The iPhone and the PC must be on the same network.
4. Start the dev server and open the app:

```powershell
cd apps\mobile
npx expo start --lan
```

In Expo Go choose "Enter URL manually" and type the `exp://...:8081` address the terminal prints (or scan the QR code). Stop the server with Ctrl+C.
