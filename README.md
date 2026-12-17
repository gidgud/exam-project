# Exam Project

Our exam project for a Full Stack Node.js draw-and-guess website, built with Express, Svelte, Socket.IO and SQLite. Players draw and guess in groups, with a scoreboard for each group and user stats.

## Features

- Multiplayer draw and guess game, taking turns, timed rounds, word hint and points for guessing fast
- Groups with invite code
- XP and level
- Per-group scoreboard
- Sign up and get a welcome email that goes to an Ethereal test inbox
- Login and check profile
- Admin role panel

## Tech stack

- **Client:** Svelte, Vite, socket.io-client, svelte-routing, svelte-sonner
- **Server:** Socket.IO, Express, express-session, express-rate-limit, bcrypt, nodemailer, dotenv
- **Database:** SQLite via better-sqlite3

## Setup

1. Install dependencies:

   ```sh
   cd server
   npm install
   cd ../client
   npm install
   ```

2. Create environment file:

   Copy `server/.env.example` to `server/.env` and fill in secrets

3. Create the database and the admin user (in `server/`)

   **Warning:** This deletes all existing users, groups and stats

   ```sh
   npm run create-database
   ```

## Linting

Run in `client/` and `server/`

```sh
npm run lint
npm run lint-fix
```

## Formatting

Run in `client/` and `server/`

```sh
npm run format
npm run format-check
```

## Running

### Development

Run Development while coding, it needs two terminals running

1. Start the server (in `server/`):

   ```sh
   npm run start-dev
   ```

2. Start the client (in `client/`):

   ```sh
   npm run dev
   ```

3. Open http://localhost:5173

Vite forwards `/socket.io` and `/api` requests to the server port 8080 with a proxy, so the server must run on 8080

### Production

Run finished app: Express serves the static files, one server, one port

1. Build the client (in `client/`):

   ```sh
   npm run build
   ```

2. Start the server (in `server/`):

   ```sh
   npm start
   ```

3. Open http://localhost:8080

After changing client code, run `npm run build` again

## Admin login

Username = "admin" or Email = "admin@email.com", Password: the ADMIN_PASSWORD you set in `server/.env`
