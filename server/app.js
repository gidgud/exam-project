import "dotenv/config";

import express from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import path from "path";

const app = express();

app.use(express.json());

app.use(express.static("../client/dist"));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: false },
  }),
);

const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  message: { errorMessage: "Too many attempts, try later" },
  skipSuccessfulRequests: true,
  // store: ... , // Redis, Memcached, etc. See below.
});

// Apply the rate limiting middleware to all auth requests.
app.use("/api/auth/login", authenticationLimiter);
app.use("/api/auth/signup", authenticationLimiter);

import authRouter from "./routers/authRouter.js";
app.use(authRouter);

import groupsRouter from "./routers/groupsRouter.js";
app.use(groupsRouter);

import usersRouter from "./routers/usersRouter.js";
app.use(usersRouter);

import drawingsRouter from "./routers/drawingsRouter.js";
app.use(drawingsRouter);

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.resolve("../client/dist/index.html"));
});

const PORT = process.env.PORT ?? 8080;

const server = app.listen(PORT, (error) => {
  if (error) {
    console.log("Error starting the server", error);
    return;
  }
  console.log("Server is running on port", server.address().port);
});
