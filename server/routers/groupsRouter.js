import { Router } from "express";
import { isAuthenticated } from "../middleware/authMiddleware.js";
import db from "../database/connection.js";
import { generateUniqueInviteCode } from "../util/generate-invite-code.js";

const router = Router();

router.get("/api/groups/:groupId", isAuthenticated, (req, res) => {
  const groupId = Number(req.params.groupId);
  const sessionUserId = Number(req.session.user.id);

  try {
    const group = db
      .prepare(
        `
                SELECT groups.*, owner.username AS owner_username
                FROM groups
                JOIN users_group ON groups.id = users_group.group_id
                LEFT JOIN users owner ON groups.owner_id = owner.id
                WHERE groups.id = ? AND users_group.user_id = ?
            `,
      )
      .get(groupId, sessionUserId);

    if (!group) {
      return res
        .status(404)
        .send({ errorMessage: "Group not found or access denied." });
    }

    res.status(200).send({ data: group });
  } catch {
    res.status(500).send({ errorMessage: "Could not find group." });
  }
});

router.get("/api/groups/:groupId/users", isAuthenticated, (req, res) => {
  const groupId = Number(req.params.groupId);
  const userId = Number(req.session.user.id);

  try {
    const result = db
      .prepare(`SELECT 1 FROM users_group WHERE group_id = ? AND user_id = ?`)
      .get(groupId, userId);
    if (!result) {
      return res
        .status(404)
        .send({ errorMessage: "Group not found or access denied" });
    }
  } catch {
    return res.status(500).send({ errorMessage: "Database error" });
  }

  try {
    const result = db
      .prepare(
        `
        SELECT 
            users.id, 
            users.username,
            users.xp,
            users.total_wins AS global_wins,
            users.total_games AS global_games,
            users_group.total_wins AS group_wins,
            users_group.total_games AS group_games,
            users_group.joined_at
        FROM users_group 
        JOIN users ON users_group.user_id = users.id 
        WHERE users_group.group_id = ?
    `,
      )
      .all(groupId);

    res.status(200).send({ data: result });
  } catch {
    res.status(500).send({ errorMessage: "Could not find users." });
  }
});

router.get("/api/groups", isAuthenticated, (req, res) => {
  const sessionUserId = req.session.user.id;

  try {
    const result = db
      .prepare(
        `
            SELECT 
            groups.*,
            owner.username AS owner_username,
            (
            SELECT GROUP_CONCAT(member.username, ', ')
            FROM users_group ug
            JOIN users member ON ug.user_id = member.id
            WHERE ug.group_id = groups.id
            ) AS members
            FROM groups
            JOIN users_group ON groups.id = users_group.group_id
            LEFT JOIN users owner ON groups.owner_id = owner.id
            WHERE users_group.user_id = ?
            `,
      )
      .all(sessionUserId);

    res.status(200).send({ data: result });
  } catch {
    res.status(500).send({ errorMessage: "Could not find groups." });
  }
});

router.post("/api/groups", isAuthenticated, (req, res) => {
  const name = req.body.name;
  const ownerId = Number(req.session.user.id);

  let inviteCode;

  try {
    inviteCode = generateUniqueInviteCode();

    const createGroup = db.transaction(() => {
      const result = db
        .prepare(
          "INSERT INTO groups (name, invite_code, owner_id) VALUES (?, ?, ?)",
        )
        .run(name, inviteCode, ownerId);

      const groupId = result.lastInsertRowid;

      db.prepare(
        "INSERT INTO users_group (user_id, group_id) VALUES (?, ?)",
      ).run(ownerId, groupId);

      return groupId;
    });

    const groupId = createGroup();

    res.status(201).send({
      data: {
        id: groupId,
        name,
        inviteCode,
        ownerId,
      },
    });
  } catch {
    res.status(500).send({ errorMessage: "Could not create new group." });
  }
});

router.post("/api/groups/join", isAuthenticated, (req, res) => {
  const inviteCode = req.body.inviteCode;
  const sessionUserId = Number(req.session.user.id);

  try {
    const group = db
      .prepare("SELECT * FROM groups WHERE invite_code = ?")
      .get(inviteCode);

    if (!group) {
      return res.status(404).send({ errorMessage: "Group not found." });
    }

    const existingMember = db
      .prepare("SELECT * FROM users_group WHERE user_id = ? AND group_id = ?")
      .get(sessionUserId, group.id);

    if (existingMember) {
      return res
        .status(409)
        .send({ errorMessage: "User is already in this group." });
    }

    const result = db
      .prepare("INSERT INTO users_group (user_id, group_id) VALUES (?, ?)")
      .run(sessionUserId, group.id);

    res.status(201).send({ data: { id: result.lastInsertRowid } });
  } catch {
    res.status(500).send({ errorMessage: "User could not join group." });
  }
});

router.post(
  "/api/groups/:groupId/generate-new-invite-code",
  isAuthenticated,
  (req, res) => {
    const groupId = Number(req.params.groupId);
    const ownerId = Number(req.session.user.id);
    let inviteCode;

    try {
      inviteCode = generateUniqueInviteCode();

      const group = db
        .prepare("SELECT owner_id FROM groups WHERE id = ?")
        .get(groupId);

      if (!group) {
        return res.status(404).send({ errorMessage: "Group not found." });
      }

      if (group.owner_id !== ownerId) {
        return res.status(403).send({
          errorMessage: "Not authorized to generate a new invite code.",
        });
      }

      db.prepare("UPDATE groups SET invite_code = ?  WHERE id = ?").run(
        inviteCode,
        groupId,
      );

      res.status(200).send({ data: inviteCode });
    } catch {
      res
        .status(500)
        .send({ errorMessage: "Could not generate a new invite code." });
    }
  },
);

router.delete("/api/groups/:groupId", isAuthenticated, (req, res) => {
  const groupId = Number(req.params.groupId);
  const ownerId = Number(req.session.user.id);

  try {
    const group = db
      .prepare("SELECT owner_id FROM groups WHERE id = ?")
      .get(groupId);

    if (!group) {
      return res.status(404).send({ errorMessage: "Group not found." });
    }

    if (group.owner_id !== ownerId) {
      return res
        .status(403)
        .send({ errorMessage: "Not authorized to delete group." });
    }

    db.prepare("DELETE FROM groups WHERE id = ?").run(groupId);

    res.status(200).send({ data: groupId });
  } catch {
    res.status(500).send({ errorMessage: "Could not delete group." });
  }
});

router.delete(
  "/api/groups/:groupId/users/:userId",
  isAuthenticated,
  (req, res) => {
    const groupId = Number(req.params.groupId);
    const userId = Number(req.params.userId);
    const sessionUserId = Number(req.session.user.id);

    try {
      const group = db
        .prepare("SELECT owner_id FROM groups WHERE id = ?")
        .get(groupId);

      if (!group) {
        return res.status(404).send({ errorMessage: "Group not found." });
      }

      if (sessionUserId !== userId && sessionUserId !== group.owner_id) {
        return res
          .status(403)
          .send({ errorMessage: "Not authorized to remove this user." });
      }

      if (userId === group.owner_id) {
        return res.status(403).send({
          errorMessage:
            "Can't leave group as owner. Must delete group instead.",
        });
      }

      const result = db
        .prepare("DELETE FROM users_group WHERE user_id = ? AND group_id = ?")
        .run(userId, groupId);

      if (result.changes === 0) {
        return res
          .status(404)
          .send({ errorMessage: "User not found in group." });
      }

      res.status(200).send({
        data: {
          userId,
          groupId,
        },
      });
    } catch {
      res
        .status(500)
        .send({ errorMessage: "User could not be removed from group." });
    }
  },
);

export default router;
