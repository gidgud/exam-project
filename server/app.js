import "dotenv/config";

import express from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import path from "path";
import http from "http";
import { Server } from "socket.io";

const app = express();

const server = http.createServer(app);
const io = new Server(server);

const rooms = new Map();

io.on("connection", (socket) => {
  const user = socket.request.session.user;
  if (!user) {
    socket.disconnect();
    return;
  }

  socket.on("join-game", (groupId) => {
    const room = `group-${groupId}`;
    socket.join(room);
    socket.data.room = room;

    if (!rooms.has(room)) {
      rooms.set(room, new Map());
    }

    rooms.get(room).set(socket.id, { id: user.id, username: user.username });

    io.to(room).emit("player-updated", [...rooms.get(room).values()]);
  });

  socket.on("disconnect", () => {
    const room = socket.data.room;

    if (!room) {
      return;
    }

    rooms.get(room).delete(socket.id);
    if (rooms.get(room).size === 0) {
      rooms.delete(room);
    } else {
      io.to(room).emit("player-updated", [...rooms.get(room).values()]);
    }
  });
});

app.use(express.json());

app.use(express.static("../client/dist"));

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: false },
});

app.use(sessionMiddleware);

io.engine.use(sessionMiddleware);

const authenticationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // Limit each IP to 5 requests per `window` (here, per 15 minutes).
  standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
  ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
  message: { errorMessage: "Too many attempts, try later" },
  skipSuccessfulRequests: true,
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

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.resolve("../client/dist/index.html"));
});

const PORT = process.env.PORT ?? 8080;

server.listen(PORT);
