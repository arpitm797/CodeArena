# Codeforce

Codeforce is a programming practice and contest app built with Next.js, Prisma, and PostgreSQL.

## Run locally

1. Install and start Docker Desktop. Verify `docker info` succeeds.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Apply the database migrations and generate the Prisma client:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Sync the active problem catalog and create the demo account without clearing contest or submission data:

   ```bash
   npm run sync:catalog
   npm run seed:demo
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

### Demo account

- Email: `demo@codearena.dev`
- Password: `CodeArenaDemo123!`

Sign-up is also available at `/signup`.

In production, set `SESSION_SECRET` to a long, random secret. Local development uses a built-in development-only fallback when it is unset.

Code execution runs in a fresh Docker container for each request. The first run for a language pulls its runtime image automatically.
