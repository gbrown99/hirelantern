# HireLantern

A job board where people can search listings, apply for jobs and post their own. Admins get a dashboard for looking after users, listings and support tickets.

This is based on a group project that four of us finished in April 2026. Most of it has been rewritten since then. [My part in it](#my-part-in-it) is further down.

![The job board, with filters on the left and listings on the right](docs/screenshots/job-board.jpg)

## What it does

Anyone can search listings by keyword, job type, industry and minimum salary, and sort the results. The search is kept in the address, so it can be shared or bookmarked.

With an account you can:

- apply for a job, withdraw, and see whether you were accepted
- post and edit your own listings, take them off the board, and accept or reject the people who apply
- add a photo and a resume to your profile
- rate and comment on other people's profiles
- report a listing or a user, or ask support for help

Admins can also:

- disable, promote or delete users
- edit or delete any listing
- resolve and delete support tickets
- see charts and reports on users, listings, applications and tickets

| My applications | Admin dashboard |
|---|---|
| ![A user's applications with their status](docs/screenshots/applications.jpg) | ![Charts, accounts and support tickets on the admin dashboard](docs/screenshots/admin-dashboard.jpg) |

## Built with

| Part | Tools |
|---|---|
| Client | React 19, React Router, Vite, Tailwind CSS, Recharts, nginx |
| Server | Node.js, Express 5, MongoDB, Mongoose |
| Sign-in | bcrypt, JSON Web Tokens in httpOnly cookies |
| Tests | Jest and Supertest for the server, Vitest and React Testing Library for the client, GitHub Actions |

The design started in Figma.

## My part in it

I worked on the website, the API and the Docker setup. These parts of the group project were mostly mine:

- creating an account, on the website and in the API, and being signed in right after
- profile photos, from uploading them to showing them in the navigation bar
- editing your own username, email, password, photo and resume
- the admin tools for editing a listing, making someone an admin, and disabling an account so it can't sign in
- the server checks that only let admins see or delete users, and only let a listing's owner or an admin edit it
- running the website in Docker behind nginx
- most of the website's tests

I also built the first versions of the navigation bar, the profile page, applying for jobs, the page for posting your own jobs, and searching users by name or email. Teammates extended or replaced those later.

## Run it with Docker

1. Copy `.env.example` to `.env`.

2. Make a secret and paste it into `.env` after `JWT_SECRET=`. Docker won't start the app without one.

   ```bash
   docker run --rm node:24 node -p "require('crypto').randomBytes(32).toString('hex')"
   ```

3. Build and start everything:

   ```bash
   docker compose up --build
   ```

4. In a second terminal, load the sample data. This replaces whatever is in the database.

   ```bash
   docker compose exec backend npm run populate:db
   ```

5. Open http://localhost:4000 and sign in.

   | Username | Password | Admin |
   |---|---|---|
   | `demouser` | `Try-It-Out-1` | No |
   | `adminuser` | `ADMIN_PASSWORD` from `.env`, or the one step 4 prints if you left it blank | Yes |

If something seems stuck, this deletes the database so you can start again from step 3:

```bash
docker compose down -v --remove-orphans
```

## Run it without Docker

You need Node 24 and a MongoDB database. Set `JWT_SECRET` and `MONGODB_URI` in `.env`, then use two terminals.

```bash
cd server
npm install
npm run dev
```

```bash
cd client
npm install
npm run dev
```

The site is at http://localhost:5173 and sends its API requests to the server on port 3000. To load the sample data, run `npm run populate:db` in `server`.

## Put the demo online

`docker-compose.demo.yml` turns the site into a public demo. It adds HTTPS, turns off sign-up and loads fresh sample data every night at 11:00 UTC. The sign-in form comes filled in with the demo account, and visitors can't change that account's name, email, password or photo.

You need a server with Docker, a domain name whose A record points to it, and ports 80 and 443 open. 1 GB of memory is enough if the server also has 2 GB of swap. Don't add an AAAA (IPv6) record, because everyone coming in over IPv6 would share one sign-in limit.

1. Clone this repo on the server and create `.env` with these four lines. Use your own domain, secret and password.

   ```
   COMPOSE_FILE=docker-compose.yml:docker-compose.demo.yml
   SITE_ADDRESS=jobs.example.com
   JWT_SECRET=
   ADMIN_PASSWORD=
   ```

2. Start it. The certificate is set up for you, which can take a minute the first time.

   ```bash
   docker compose up -d --build
   ```

To update the site later, run `git pull` and then step 2 again.

## Settings

These go in `.env`, which should never be committed.

| Setting | What it does |
|---|---|
| `JWT_SECRET` | Signs the login cookies. Required, and at least 32 characters in production. |
| `ADMIN_PASSWORD` | Password for the sample admin. It needs a capital letter and a symbol. Leave it blank to have one made up. |
| `MONGODB_URI` | Where the database is. Docker sets this for you. |
| `DEMO_MODE` | Set to `true` to share the demo account and turn off sign-up. `docker-compose.demo.yml` does this for you. |
| `SITE_ADDRESS` | The demo's domain name, without `https://`. |

## Run the tests

With Docker:

```bash
docker compose run --rm backend npm test
docker compose run --rm frontend-test
```

Without Docker, run `npm test` in `server` or `client`. GitHub Actions runs both on every push, along with a linter.

## The API

Everything is under `/api` and answers in JSON. A request that fails gets an `error` with a message that can be shown as it is.

| Address | What it's for |
|---|---|
| `/session` | Who is signed in |
| `/accounts` | Sign up, sign in and out, change your own account |
| `/profiles/:username` | Someone's profile, photo and comments |
| `/jobs` | Search and post jobs. `/jobs/mine` has your own. |
| `/applications` | Apply, withdraw, and accept or reject people |
| `/tickets` | Messages to support |
| `/users`, `/reports` | Admins only |

## Where things are

```
client/src/pages        one file per page
client/src/components   forms, cards and lists the pages use
client/src/testing      client tests
server/routes           the API
server/models           what's stored in MongoDB, and the rules for it
server/middleware       sign-in checks, limits, errors and demo mode
server/scripts          sample data and the demo's nightly reset
server/testing          server tests
```

## How accounts are protected

- Passwords are hashed with bcrypt.
- The server checks the account on every signed-in request, so disabling or demoting someone works right away. Changing a password signs out every other device.
- Signing in gives the same answer for a wrong password and an unknown username, and takes just as long.
- A visitor gets ten failed sign-ins and 100 changes every 15 minutes.
- Your list of applications is private to you. Employers only see who applied to their own listings.
