const rooms = new Map();

export default function gameSockets(io) {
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
}
