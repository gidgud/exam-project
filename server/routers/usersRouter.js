import { Router } from "express";
import { isAuthenticated, isAdmin } from "../middleware/authMiddleware.js";
import db from "../database/connection.js";

const router = Router();

router.get("/api/profile/:userId", isAuthenticated, (req, res) => {
  const userId = Number(req.params.userId);

  try {
    const user = db
      .prepare(
        "SELECT id, username, email, role, xp, created_at FROM users WHERE id = ?",
      )
      .get(userId);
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

router.delete("/api/users", isAuthenticated, (req, res) => {
  const sessionUserId = req.session.user.id;

  let result;

  try {
    result = db.prepare("DELETE FROM users WHERE id = ?").run(sessionUserId);
  } catch {
    return res.status(500).send({ errorMessage: "User was not deleted." });
  }

  req.session.destroy((error) => {
    if (error) {
      return res.status(500).send({ errorMessage: "Something went wrong" });
    }
    res.clearCookie("connect.sid");
    res.status(200).send({ data: result });
  });
});

export default router;
