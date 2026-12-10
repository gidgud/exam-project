import db from "../database/connection.js";
import { words } from "../util/words.js";

const rooms = new Map();
const ROUND_MS = 60 * 1000;
const PAUSE_MS = 5 * 1000;
const MAX_LINES = 5000;

function endGame(io, room) {
  const game = rooms.get(room);
  if (!game) return;
  game.turnOrder = null;

  const entries = [...game.scores.entries()];
  const presentIds = [...game.players.values()].map((player) => player.id);
  const presentEntries = entries.filter((entry) =>
    presentIds.includes(entry[0]),
  );
  const points = presentEntries.map((entry) => entry[1].points);
  const maxPoints = Math.max(0, ...points);
  const winnerEntries = presentEntries.filter(
    (entry) => entry[1].points === maxPoints,
  );
  const winners = winnerEntries.map((entry) => entry[1].username);
  const winnerIds = winnerEntries.map((entry) => entry[0]);
  const uniqueIds = [...new Set(presentIds)];

  const saveResults = db.transaction(() => {
    uniqueIds.forEach((id) => {
      const score = game.scores.get(id);
      const points = score ? score.points : 0;
      const win = winnerIds.includes(id) ? 1 : 0;

      db.prepare(
        "UPDATE users SET xp = xp + ?, total_wins = total_wins + ?, total_games = total_games + 1 WHERE id = ?",
      ).run(points, win, id);

      db.prepare(
        "UPDATE users_group SET total_wins = total_wins + ?, total_games = total_games + 1 WHERE group_id = ? AND user_id = ?",
      ).run(win, game.groupId, id);
    });
  });

  try {
    saveResults();
  } catch (error) {
    console.error("Could not save game results", error);
  }

  io.to(room).emit("game-ended", {
    scores: [...game.scores.values()],
    winners: winners,
  });
}

function startRound(io, room) {
  const game = rooms.get(room);
  if (!game) return;
  if (!game.turnOrder) return;
  if (game.timer) return;
  let drawerId = null;
  while (!drawerId && game.turnIndex < game.turnOrder.length) {
    const candidate = game.turnOrder[game.turnIndex];
    game.turnIndex++;
    if (game.players.has(candidate)) {
      drawerId = candidate;
    }
  }
  if (!drawerId) {
    endGame(io, room);
    return;
  }
  game.lines = [];
  game.guessed = new Set();
  game.timer = setTimeout(() => {
    endRound(io, room);
  }, ROUND_MS);

  const word = words[Math.floor(Math.random() * words.length)];
  const hint = word
    .split(" ")
    .map((part) => "_".repeat(part.length))
    .join(" ");
  game.drawerId = drawerId;
  game.word = word;
  game.endsAt = Date.now() + ROUND_MS;
  io.to(room).emit("timer-started", { msLeft: ROUND_MS });
  io.to(drawerId).emit("your-turn", word);
  io.to(room)
    .except(drawerId)
    .emit("round-started", {
      drawer: game.players.get(drawerId).username,
      hint: hint,
    });
}

function endRound(io, room) {
  const game = rooms.get(room);
  if (!game) return;
  clearTimeout(game.timer);
  game.timer = null;
  io.to(room).emit("round-ended", { word: game.word });
  game.word = null;
  setTimeout(() => {
    startRound(io, room);
  }, PAUSE_MS);
}

function addPoints(scores, id, username, amount) {
  if (!scores.has(id)) {
    scores.set(id, { username, points: 0 });
  }
  scores.get(id).points += amount;
}

function isValidLine(line) {
  if (typeof line !== "object" || line === null) {
    return false;
  }
  const values = [line.fromX, line.fromY, line.toX, line.toY];
  return values.every((value) => Number.isFinite(value));
}

export default function gameSockets(io) {
  io.on("connection", (socket) => {
    const user = socket.request.session.user;
    if (!user) {
      socket.disconnect();
      return;
    }

    socket.on("start-game", () => {
      const room = socket.data.room;
      if (!room) return;
      const game = rooms.get(room);

      if (game.turnOrder) return;

      game.scores = new Map();
      io.to(room).emit("scores-updated", [...game.scores.values()]);

      const ids = [...game.players.keys()];
      game.turnOrder = [...ids, ...ids, ...ids];
      game.turnIndex = 0;

      startRound(io, room);
    });

    socket.on("join-game", (rawGroupId) => {
      const groupId = Number(rawGroupId);
      if (!Number.isInteger(groupId)) {
        socket.emit("join-game-error", { errorMessage: "Invalid group" });
        return;
      }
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
      const existing = rooms.get(room);
      if (existing && existing.turnOrder) {
        socket.emit("join-game-error", {
          errorMessage: "A game is already running, wait for it to finish",
        });
        return;
      }
      socket.join(room);
      socket.data.room = room;

      if (!rooms.has(room)) {
        rooms.set(room, {
          players: new Map(),
          lines: [],
          scores: new Map(),
          groupId: groupId,
        });
      }

      rooms
        .get(room)
        .players.set(socket.id, { id: user.id, username: user.username });

      io.to(room).emit("player-updated", [...rooms.get(room).players.values()]);

      const game = rooms.get(room);
      socket.emit("scores-updated", [...game.scores.values()]);

      socket.emit("draw-history", rooms.get(room).lines);
    });

    socket.on("draw-line", (line) => {
      const room = socket.data.room;
      if (!room) {
        return;
      }
      if (!isValidLine(line)) return;
      const cleanLine = {
        fromX: line.fromX,
        fromY: line.fromY,
        toX: line.toX,
        toY: line.toY,
      };
      const game = rooms.get(room);
      if (socket.id !== game.drawerId) {
        return;
      }
      if (game.lines.length >= MAX_LINES) return;
      rooms.get(room).lines.push(cleanLine);
      socket.to(room).emit("draw-line", cleanLine);
    });

    socket.on("guess", (guess) => {
      const room = socket.data.room;
      if (!room) {
        return;
      }
      const game = rooms.get(room);
      if (!game.word) return;
      if (game.guessed.has(user.id)) return;
      if (socket.id === game.drawerId) return;
      if (typeof guess !== "string" || guess.length > 50) return;

      const cleaned = guess.trim();
      if (cleaned === "") return;

      if (cleaned.toLowerCase() === game.word.toLowerCase()) {
        game.guessed.add(user.id);
        const points = Math.max(100 - (game.guessed.size - 1) * 20, 20);
        const drawer = game.players.get(game.drawerId);
        if (drawer) {
          addPoints(game.scores, drawer.id, drawer.username, 25);
        }
        addPoints(game.scores, user.id, user.username, points);
        io.to(room).emit("scores-updated", [...game.scores.values()]);
        io.to(room).emit("correct-guess", { username: user.username });
        if (game.guessed.size === game.players.size - 1) {
          endRound(io, room);
        }
      } else {
        io.to(room).emit("chat-message", {
          username: user.username,
          text: cleaned,
        });
      }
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
        const game = rooms.get(room);
        const stillHere = [...game.players.values()].some(
          (player) => player.id === user.id,
        );
        if (!stillHere) {
          game.scores.delete(user.id);
          io.to(room).emit("scores-updated", [...game.scores.values()]);
        }
        if (socket.id === game.drawerId && game.word) {
          endRound(io, room);
        }
      }
    });
  });
}
