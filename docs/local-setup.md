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

## 6. Let the iPhone reach the API on your PC

Needed once per working session on a trusted network. The phone cannot use `127.0.0.1` (that is the phone itself), so the app calls your PC's LAN address.

1. Find the PC's address with `ipconfig` (the IPv4 address of your Ethernet or Wi-Fi adapter).
2. `apps/api/.env`: set `HOST=0.0.0.0` so the API listens on the network, not only on the PC. It is read-only with sample data, but anyone on the same network can then reach it.
3. `apps/mobile/.env` (untracked; copy `.env.example`): set `EXPO_PUBLIC_API_URL=http://<that address>:4000`. Expo copies `EXPO_PUBLIC_*` values into the bundle, so never put a secret there. After changing it, start Expo with `--clear`.
4. Windows blocks incoming connections by default. In an administrator PowerShell, allow only port 4000 and only from your own subnet:

```powershell
New-NetFirewallRule -DisplayName "Fasdakleba API dev (4000)" -Direction Inbound -Protocol TCP -LocalPort 4000 -RemoteAddress LocalSubnet -Action Allow -Profile Public,Private
```

Remove it when you stop working: `Remove-NetFirewallRule -DisplayName "Fasdakleba API dev (4000)"`. Also set `HOST=127.0.0.1` again. 5. Postgres should not listen on the network. In `C:\Program Files\PostgreSQL\16\data\postgresql.conf` set `listen_addresses = 'localhost'`, then `Restart-Service postgresql-x64-16` (administrator). 6. Start the API (`pnpm --filter @fasdakleba/api dev`), then Expo. The home screen shows `API: reachable` when it works.

If the phone says "failed": a timeout points to the firewall or a different network; a "network request failed" message may mean iOS blocks plain `http` (not seen so far).

## 7. End-to-end tests (optional)

`pnpm test:e2e` drives the web build of the app in Chromium with Playwright. Needs Postgres running. Once: `npx playwright install chromium` (about 140 MB). Each run reseeds the sample rows of the dev database, starts the Expo web preview on port 8091 and uses the API on port 4000 (started if it is not already running). It does not test the iPhone.
