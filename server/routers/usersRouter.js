import { Router } from "express";
import { isAuthenticated, isAdmin } from "../middleware/authMiddleware.js";
import db from "../database/connection.js";

const router = Router();

router.get("/api/profile", isAuthenticated, (req, res) => {
  try {
    const user = db
      .prepare(
        "SELECT username, email, role, created_at FROM users WHERE id = ?",
      )
      .get(req.session.user.id);
    res.send({ data: user });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ errorMessage: "Something went wrong" });
  }
});

router.get("/api/users", isAuthenticated, isAdmin, (req, res) => {
  try {
    const users = db
      .prepare("SELECT id, username, role, email, created_at FROM users")
      .all();
    res.send({ data: users });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ errorMessage: "Something went wrong" });
  }
});

export default router;
