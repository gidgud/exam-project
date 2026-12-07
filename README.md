# Exam Project

Our exam project for a Full Stack Node.js draw-and-guess website, built with Express. Players draw and guess in groups, with a scoreboard for each group and user stats.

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

   ```sh
   npm run create-database
   ```

**Warning:** This deletes all existing users

## Linting

```sh
npm run lint
npm run lint-fix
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

Vite forwards `/api` requests to the server port 8080 with a proxy, so the server must run on 8080
