import { Router } from "express";
import { isAuthenticated } from "../middleware/authMiddleware.js";
import crypto from "node:crypto";
import db from "../database/connection.js";

const router = Router();

// ================================ GROUPS END POINTS =========================================

router.get("/api/groups/:groupId/dashboard", isAuthenticated, (req, res) => {

const groupId = Number(req.params.groupId);

try {

    const result = db
    .prepare("SELECT users.id, users.username FROM user_groups JOIN users ON user_groups.user_id = users.id WHERE user_groups.group_id = ?")
    .all(groupId);

    res.status(200).send( {data: result} );

} catch {
    res.status(500).send({ errorMessage: "Could not find users."});

};
});

router.post("/api/groups", isAuthenticated, (req, res) => {

const name = req.body.name;
const ownerId = Number(req.session.user.id);
let inviteCode;

try {

    while(!inviteCode) {

        const uniqueInviteCode = crypto.randomBytes(6).toString("hex").toUpperCase();

        const existingCode = db
            .prepare("SELECT * FROM groups WHERE invite_code = ?")
            .get(uniqueInviteCode);

        if(!existingCode) {
            inviteCode = uniqueInviteCode;
        };

    };

    const createGroup = db.transaction(() => {

    const result = db
        .prepare("INSERT INTO groups (name, invite_code, owner_id) VALUES (?, ?, ?)")
        .run(name, inviteCode, ownerId);

        const groupId = result.lastInsertRowid;

        db
        .prepare("INSERT INTO user_groups (user_id, group_id) VALUES (?, ?)")
        .run(ownerId, groupId);

    return groupId;

    })

    const groupId = createGroup();

    res.status(201).send({ 
        data: { 
            id: groupId, 
            name, 
            inviteCode, 
            ownerId } });
    
} catch {

    res.status(500).send({ errorMessage: "Could not create new group."});
    
} });

router.delete("/api/groups/:groupId", isAuthenticated, (req, res) => {

    const groupId = Number(req.params.groupId);
    const ownerId = Number(req.session.user.id);

    try {

        const group = db
            .prepare("SELECT owner_id FROM groups WHERE id = ?")
            .get(groupId);

        if(!group) {
            return res.status(404).send({ errorMessage: "Group not found." })
        }    

        if(group.owner_id !== ownerId) {
            return res.status(403).send({ errorMessage: "Not authorized to delete group." });
        }    

        const deleteGroup = db.transaction(() => {

        db
        .prepare("DELETE FROM user_groups WHERE group_id = ?")
        .run(groupId);

        db
        .prepare("DELETE FROM groups WHERE id = ?")
        .run(groupId);

        });

        deleteGroup();

        res.status(200).send( {data: groupId} ); 

    } catch {
        res.status(500).send({ errorMessage: "Could not delete group."});
    }

});


// ================================ USER GROUPS END POINTS============================================

router.post("/api/groups/users", isAuthenticated, (req, res) => {

    const inviteCode = req.body.inviteCode;
    const sessionUserId = Number(req.session.user.id);

    try {

        const group = db
            .prepare("SELECT * FROM groups WHERE invite_code = ?")
            .get(inviteCode);

        if(!group) {
            return res.status(404).send({ errorMessage: "Group not found." });
        }   

        const existingMember = db
            .prepare("SELECT * FROM user_groups WHERE user_id = ? AND group_id = ?")
            .get(sessionUserId, group.id);

        if (existingMember) {
            return res.status(409).send({ errorMessage: "User is already in this group." });
        };

        const result = db
            .prepare("INSERT INTO user_groups (user_id, group_id) VALUES (?, ?)")
            .run(sessionUserId, group.id);

        res.status(201).send({ data: { id: result.lastInsertRowid } });

    } catch {
    
        res.status(500).send({ errorMessage: "User could not join group."});

    };

});

router.delete("/api/groups/:groupId/users/:userId", isAuthenticated, (req, res) => {

    const groupId = Number(req.params.groupId);
    const userId = Number(req.params.userId);
    const sessionUserId = Number(req.session.user.id);

    try{

        const group = db
            .prepare("SELECT owner_id FROM groups WHERE id = ?")
            .get(groupId);

        if (!group) {
            return res.status(404).send({ errorMessage: "Group not found." });
        }

        if ( sessionUserId !== userId && sessionUserId !== group.owner_id) {
            return res.status(403).send({ errorMessage: "Not authorized to remove this user." });
        }

        if ( userId === group.owner_id ) {
            return res.status(403).send({ errorMessage: "Can't leave group as owner. Must delete group instead." });
        }

        const result = db
            .prepare("DELETE FROM user_groups WHERE user_id = ? AND group_id = ?")
            .run(userId, groupId);

        if (result.changes === 0) {
            return res.status(404).send({ errorMessage: "User not found in group." });
        }

        res.status(200).send({ data: { userId, groupId } });

    } catch {
        
        res.status(500).send({ errorMessage: "User could not be removed from group."});

    };

});

export default router;