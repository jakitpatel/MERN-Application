# MERN-Application (movie API)

This repository currently contains the Express/Mongoose backend and a client Git pointer with no submodule URL or frontend files. Obtain the original frontend repository separately before attempting a frontend installation.

## Local development

Use Node.js 24 LTS, npm, and a compatible supported MongoDB server (CI uses MongoDB 8).

```sh
cd server
npm ci
npm start
```

The API defaults to http://127.0.0.1:4000 and MongoDB database cinema. It preserves the original Mongoose model and users collection. Set HOST, PORT, MONGODB_URI and CORS_ORIGINS using environment variables or copy .env.example to .env and run node --env-file=.env index.js. Never commit credentials. This unauthenticated demo deliberately binds to loopback only; public or multi-user use needs authentication, authorization, HTTPS and abuse controls.

## API

- GET /api/movies (empty collection returns 200 and an empty array)
- POST /api/movie
- GET /api/movie/:id
- PUT /api/movie/:id
- DELETE /api/movie/:id

Create/update accepts name (string), time (array of strings), rating (finite number). Unknown fields are rejected. Simple URL-encoded forms remain supported. Malformed IDs return 400; missing movies return 404. Requests are limited to 16 KiB.

## Tests

```sh
cd server
npm test
npm audit
```

Set MONGODB_TEST_URI to an isolated MongoDB test server to also run database integration tests. The tests create and drop a randomly named database. See SECURITY-AUDIT.md for the security review and limitations.
