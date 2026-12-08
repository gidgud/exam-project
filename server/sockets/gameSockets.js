import db from "../database/connection.js";
import { words } from "../util/words.js";

const rooms = new Map();

export default function gameSockets(io) {
  io.on("connection", (socket) => {
    const user = socket.request.session.user;
    if (!user) {
      socket.disconnect();
      return;
    }

    socket.on("join-game", (groupId) => {
      const membership = db
        .prepare("SELECT 1 FROM users_group WHERE group_id = ? AND user_id = ?")
        .get(groupId, user.id);

      if (!membership) {
        socket.emit("join-game-error", {
          errorMessage: "You are not a member of this group",
        });
        return;
      }

      const room = `group-${groupId}`;
      socket.join(room);
      socket.data.room = room;

      if (!rooms.has(room)) {
        rooms.set(room, { players: new Map(), lines: [] });
      }

      rooms
        .get(room)
        .players.set(socket.id, { id: user.id, username: user.username });

      io.to(room).emit("player-updated", [...rooms.get(room).players.values()]);
      socket.emit("draw-history", rooms.get(room).lines);
    });

    socket.on("start-round", () => {
      const room = socket.data.room;
      if (!room) {
        return;
      }
      const game = rooms.get(room);
      game.lines = [];

      const socketIds = [...game.players.keys()];
      const drawerId = socketIds[Math.floor(Math.random() * socketIds.length)];
      const word = words[Math.floor(Math.random() * words.length)];
      game.drawerId = drawerId;
      game.word = word;
      io.to(drawerId).emit("your-turn", word);
      io.to(room)
        .except(drawerId)
        .emit("round-started", {
          drawer: game.players.get(drawerId).username,
          wordLength: word.length,
        });
    });

    socket.on("draw-line", (line) => {
      const room = socket.data.room;
      if (!room) {
        return;
      }
      const game = rooms.get(room);
      if (socket.id !== game.drawerId) {
        return;
      }
      rooms.get(room).lines.push(line);
      socket.to(room).emit("draw-line", line);
    });

    socket.on("disconnect", () => {
      const room = socket.data.room;

      if (!room) {
        return;
      }

      rooms.get(room).players.delete(socket.id);
      if (rooms.get(room).players.size === 0) {
        rooms.delete(room);
      } else {
        io.to(room).emit("player-updated", [
          ...rooms.get(room).players.values(),
        ]);
      }
    });
  });
}
