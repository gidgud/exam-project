import { Router } from "express";
import crypto from "node:crypto";
import db from "../database/connection.js";

const router = Router();

router.post("/api/create-group", async (req, res) => {

const { name, owner_id} = req.body;

const invite_code = crypto.randomBytes(3).toString("hex").toUpperCase();

try {

    const result = db
    .prepare(
        "INSERT INTO groups (name, invite_code, owner_id) VALUES (?, ?, ?)"
    ).run(name, invite_code, owner_id);

    res.status(201).send({ data: { id: result.lastInsertRowid, name, invite_code, owner_id } });
    
} catch {

    res.status(500).send({ error: "Could not create new group."})
    
} });

router.post("/api/delete-group", (req, res) => {

    const { id } = req.body;

    try {

        const result = db.prepare(
            "DELETE FROM groups WHERE id = ?"
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).send({ error: "Group not found." });
        }

        res.status(200).send( { message: "Group was deleted" }); 

    } catch {
        res.status(500).send({ error: "Could not delete group."})
    }

});

export default router;
