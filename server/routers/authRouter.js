import { Router } from "express";
import db from "../database/connection.js";
import bcrypt from "bcrypt";
import { sendWelcomeEmail } from "../util/mailer.js";

const router = Router();

router.post("/api/auth/signup", async (req, res) => {
  const { username, email, password, accepted } = req.body ?? {};

  if (accepted !== true) {
    return res
      .status(400)
      .send({ errorMessage: "You must accept the privacy policy!" });
  }

  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !username ||
    !email ||
    !password
  ) {
    return res.status(400).send({
      errorMessage: "Username, email, and password must be non-empty strings",
    });
  }

  if (username.includes("@")) {
    return res.status(400).send({ errorMessage: "Username cannot contain @" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .prepare(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      )
      .run(username, email, passwordHash);

    res.status(201).send({ data: { id: result.lastInsertRowid, username } });

    sendWelcomeEmail(email, username).catch((error) => console.error(error));
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .send({ errorMessage: "Username or Email already exists" });
    }
    console.error(error);
    res.status(500).send({ errorMessage: "Something went wrong" });
  }
});

router.post("/api/auth/login", async (req, res) => {
  const { identifier, password } = req.body ?? {};

  if (
    typeof identifier !== "string" ||
    typeof password !== "string" ||
    !identifier ||
    !password
  ) {
    return res.status(400).send({
      errorMessage: "Username/email, and password must be non-empty strings",
    });
  }

  try {
    const user = db
      .prepare(
        "SELECT id, username, role, password_hash FROM users WHERE username = ? OR email = ?",
      )
      .get(identifier, identifier);

    const passwordMatches =
      user && (await bcrypt.compare(password, user.password_hash));

    if (!passwordMatches) {
      return res
        .status(401)
        .send({ errorMessage: "Invalid username/email or password" });
    }

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).send({ errorMessage: "Something went wrong" });
      }
      req.session.user = {
        id: user.id,
        username: user.username,
        role: user.role,
      };
      res.send({ data: req.session.user });
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ errorMessage: "Something went wrong" });
  }
});

router.get("/api/auth/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).send({ errorMessage: "No user signed in" });
  }
  res.send({ data: req.session.user });
});

router.post("/api/auth/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).send({ errorMessage: "Something went wrong" });
    }
    res.clearCookie("connect.sid");
    res.send({ data: "Logged out" });
  });
});

export default router;
