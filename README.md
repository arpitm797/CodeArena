# CodeArena

CodeArena is a programming practice and contest app built with Next.js, Prisma, and PostgreSQL.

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

## Production code runner

Vercel cannot access the app server's Docker daemon. Keep the Next.js app and database on Vercel/Neon, and run the isolated code runner on a dedicated Linux VPS with Docker installed. Do not deploy the runner as a regular Render web service: this runner needs a host Docker daemon to create isolated containers.

On the VPS, clone this repository, install Node.js and Docker, then run:

```bash
npm ci --include=dev
docker pull node:22-alpine
docker pull python:3.12-alpine
docker pull gcc:14
RUNNER_SECRET="<same long random secret set in Vercel>" npm run start:runner
```

Put the runner behind HTTPS (for example, with Caddy or Nginx) and allow only the HTTPS endpoint through the firewall. Add `RUNNER_URL` (the HTTPS base URL) and the same `RUNNER_SECRET` to the Vercel project's Production environment variables, then redeploy. Keep this VPS dedicated to code execution; never put the database URL or app session secret on it.
