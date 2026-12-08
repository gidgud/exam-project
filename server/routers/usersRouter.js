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

router.delete("/api/users", isAuthenticated, (req, res) => {

const sessionUserId = req.session.user.id;

try {

  const deleteUser = db.transaction(() => {

  db
    .prepare("DELETE FROM user_groups WHERE group_id IN (SELECT id FROM groups WHERE owner_id = ?)")
    .run(sessionUserId);

  db
    .prepare("DELETE FROM user_groups WHERE user_id = ?")
    .run(sessionUserId);


  db
    .prepare("DELETE FROM groups WHERE owner_id = ?")
    .run(sessionUserId);

  const result = db
    .prepare("DELETE FROM users WHERE id = ?")
    .run(sessionUserId);

  return result;

  });

  const deletedUser = deleteUser();
  
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).send({ errorMessage: "Something went wrong" });
    }
    res.clearCookie("connect.sid");
    res.status(200).send({data: deletedUser});
  });
  
  } catch {

    res.status(500).send({ errorMessage: "User was not deleted."});

  };

});



export default router;
