---
name: run
description: Launch and drive the AffiliateApp Next.js app locally (Next.js + Prisma + MySQL via Laragon). Use whenever asked to run, start, or check the app locally.
---

# Running AffiliateApp locally

Stack: Next.js 16 (Turbopack) + Prisma + MySQL, served via Laragon on Windows.

## 1. Check if the dev server is already running

```powershell
try {
  Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 5 | Out-Null
  Write-Output "Already running"
} catch { Write-Output "Not running" }
```

If already running, skip to step 5.

## 2. Make sure MySQL (Laragon) is up

```powershell
Test-NetConnection -ComputerName localhost -Port 3306 -WarningAction SilentlyContinue | Select-Object TcpTestSucceeded
```

If false, start Laragon / its MySQL service before continuing.

## 3. Ensure the database exists

`.env` has `DATABASE_URL="mysql://root:@localhost:3306/affiliate_app"` (root, no password).

```powershell
$mysql = "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysql.exe"
& $mysql -u root -e "CREATE DATABASE IF NOT EXISTS affiliate_app;"
```

(If that mysql.exe path is gone after a Laragon update, resolve it with
`Get-ChildItem "C:\laragon\bin\mysql" -Recurse -Filter "mysql.exe" | Select-Object -First 1`.)

## 4. Apply migrations (safe to re-run, no-ops if already applied)

```powershell
Set-Location "D:\Project 2026\AffiliateApp"
npx prisma migrate deploy
```

Only run `npm run db:seed` on a genuinely fresh database (first time) — it creates the seed admin
accounts. Re-seeding an already-seeded DB is not needed for normal runs.

Seed credentials (for reference, from `prisma/seed.ts`):
- Admin: `admin@affiliate-app.local` / `admin123`
- Platform admin: `platform@affiliate-app.local` / `platform123`

## 5. Start the dev server (background)

```powershell
Set-Location "D:\Project 2026\AffiliateApp"
npm run dev
```

Run this via a background shell (`run_in_background: true` in Claude Code). Wait ~5-7s, then read
the task output — look for `✓ Ready in`.

## 6. Smoke test

```powershell
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 10 | Select-Object StatusCode
Invoke-WebRequest -Uri "http://localhost:3000/admin/login" -UseBasicParsing -TimeoutSec 10 | Select-Object StatusCode
```

Both should return 200.

## Notes

- `git`, `npx`, `npm`, `node` may not be on PATH in a fresh PowerShell session — git lives at
  `C:\laragon\bin\git\cmd\git.exe` if `git` is not found.
- The repo's `.git` directory lives directly inside this project folder
  (`D:\Project 2026\AffiliateApp\.git`) — do not run git commands from `D:\Project 2026`.
- `AGENTS.md` in the repo root gets a block re-written by `next dev` on every run (see
  `node_modules/next/dist/server/lib/generate-agent-files.js`) — an uncommitted diff there after
  `npm run dev` is expected, not a bug.
