# Surplus Network

[![CI](https://github.com/FancyPhoenix/surplus_network/actions/workflows/ci.yml/badge.svg)](https://github.com/FancyPhoenix/surplus_network/actions/workflows/ci.yml)

Surplus Network helps people in Myanmar find surplus food nearby. Shops post food they have left over, at a lower price or free, and buyers collect it before pick-up ends.

**Live app:** [surplus-network.vercel.app](https://surplus-network.vercel.app)

There are no reservations or online payments: buyers go to the shop and pay at the counter.

## Features

**Buyers**

- Browse discounted and free food without an account, and filter by shop type or search by name
- See the nearest food first once a location is saved
- Check the price, amount left, allergens and pick-up deadline, then get directions
- Report a post that is wrong or unsafe

**Shops**

- Register a shop and start posting once an admin approves it
- Post food with photos, update the amount left, and mark it sold out
- Invite team members by email as a manager or staff

**Admins**

- Approve or reject new shops
- Review reported posts; a post reported by 3 different buyers is hidden until it is checked
- Manage other admins and see a log of admin activity

### Shop roles

| Role | Can do |
| --- | --- |
| Owner | Everything, including managing the team |
| Manager | Create and edit posts, and edit shop details |
| Staff | View posts, update the amount left, and mark food sold out |

## Tech stack

| Area | Technology |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Lucide icons |
| Database | PostgreSQL (Neon when hosted, Docker locally), Drizzle ORM |
| Sign-in | Neon Auth, with 6-digit email codes |
| Photos | Neon Object Storage (S3-compatible), resized with sharp |
| Tests and CI | Vitest, ESLint, GitHub Actions |
| Hosting | Vercel |

## Getting started

You need [Git](https://git-scm.com), [Docker Desktop](https://www.docker.com/products/docker-desktop/) and Node.js 26 (the version in [`.nvmrc`](.nvmrc)).

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/FancyPhoenix/surplus_network.git
   cd surplus_network
   npm ci
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Start Docker Desktop, then create the local database and apply the migrations:

   ```bash
   npm run db:setup
   ```

4. Start the app and open [localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

The local database starts empty. Public pages work with these defaults, but sign-in and photos need the Neon settings below.

## Environment variables

Set these in `.env.local`, and in the Vercel project for deployments. Never commit real values.

| Variable | Needed for | Description |
| --- | --- | --- |
| `DATABASE_URL` | Everything | Database the app uses. On Neon, use the pooled URL. |
| `DB_PORT` | Local database | Docker database port. Defaults to `5438`; if you change it, change `DATABASE_URL` too. |
| `DATABASE_URL_UNPOOLED` | Neon migrations | Direct Neon URL, used by `npm run db:migrate`. |
| `NEON_AUTH_BASE_URL` | Sign-in | Neon Auth URL for your branch. |
| `NEON_AUTH_COOKIE_SECRET` | Sign-in | Random secret of at least 32 characters. |
| `NEON_AUTH_JWKS_URL` | Files function | Used by the Neon Function in `src/functions/files.ts`. |
| `AWS_ENDPOINT_URL_S3` | Photos | Neon Object Storage endpoint. |
| `AWS_ACCESS_KEY_ID` | Photos | Storage access key. |
| `AWS_SECRET_ACCESS_KEY` | Photos | Storage secret key. |
| `AWS_REGION` | Photos | Storage region. Defaults to `auto`. |
| `PHOTO_BUCKET` | Photos | Bucket name. Defaults to `uploads`; the bucket must already exist. |

### Using a Neon branch

To work on sign-in, shops, photos or the admin panel, use a Neon development branch with Neon Auth enabled:

1. Copy the branch's values into `.env.local` from the Neon console or with `neon env pull`.
2. Run `npm run db:migrate`. This changes the database in `.env.local`, so check that it isn't production.

### Adding the first admin

The person must have signed in to the app once. Then run this against the same Neon database:

```bash
npm run admin:add -- someone@example.com
```

They can now open `/admin`, where they can add other admins.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check the TypeScript types |
| `npm test` | Run the unit tests (no database needed) |
| `npm run db:setup` | Start the local database and apply migrations |
| `npm run db:stop` | Stop the local database |
| `npm run db:reset` | **Delete all local data** and recreate the database |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate:local` | Apply migrations to the local database |
| `npm run db:migrate` | Apply migrations to the Neon database in `.env.local` |
| `npm run db:studio` | Browse the local database in Drizzle Studio |

## Project structure

```text
src/
├── app/           Pages and API routes
│   ├── (auth)/    Sign-in for buyers and shops
│   ├── (buyer)/   Food, shops and buyer profile
│   ├── (seller)/  Shop registration, posts and team
│   ├── admin/     Approvals, reports, admins and activity
│   ├── api/       API routes
│   └── welcome/   Introduction for first-time visitors
├── components/    UI, grouped by area
├── db/            Database schema and connection
├── functions/     Neon Function for file uploads
├── lib/           App logic and its tests
└── proxy.ts       Sign-in checks and first-visit redirect
drizzle/           Database migrations
scripts/           Database checks and admin setup
public/            Logo and icons
```

## Deployment

The app is hosted on Vercel. Production builds apply database migrations before building, as set in [`vercel.json`](vercel.json); preview builds don't. Set the environment variables above in Vercel before deploying.

## Contributing

Read the [contributing guide](CONTRIBUTING.md) (English and မြန်မာဘာသာ) before opening a pull request, and the [style guide](DESIGN_SYSTEM.md) before changing the UI. CI runs lint, type checks, tests and a build on every pull request to `main`.

## Credits

### Team

| Contributor | Main areas |
| --- | --- |
| [@FancyPhoenix](https://github.com/FancyPhoenix) | Shop pages, buyer shop pages, backend integration |
| [@htetymon](https://github.com/htetymon) | Design tokens, buyer home, food details, location, reports and profile |
| [@tacesept](https://github.com/tacesept) | Database setup, buyer navigation, role-based workspaces |
| [@Shane-Htet-Khaing-Thu](https://github.com/Shane-Htet-Khaing-Thu) | Admin review panel |

See [all contributors](https://github.com/FancyPhoenix/surplus_network/graphs/contributors).

### Built with

- Place names from [Nominatim](https://nominatim.org), using data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) typeface
- [Lucide](https://lucide.dev) icons
- [Next.js](https://nextjs.org), [Neon](https://neon.com), [Drizzle ORM](https://orm.drizzle.team) and [Tailwind CSS](https://tailwindcss.com)
