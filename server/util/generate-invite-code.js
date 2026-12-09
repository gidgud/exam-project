import crypto from "node:crypto";
import db from "../database/connection.js";

export function generateUniqueInviteCode() {
    
  let inviteCode;

  while (!inviteCode) {
    const uniqueInviteCode = crypto
      .randomBytes(6)
      .toString("hex")
      .toUpperCase();

    const existingCode = db
      .prepare("SELECT 1 FROM groups WHERE invite_code = ?")
      .get(uniqueInviteCode);

    if (!existingCode) {
      inviteCode = uniqueInviteCode;
    }
  }

  return inviteCode;
}
