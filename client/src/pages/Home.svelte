<script>
  import io from "socket.io-client";

  const socket = io();
  const players = $state([]);

  socket.emit("join-game", 1);

  socket.on("player-joined", (username) => {
    players.push(username);
  });
</script>

<h2>Home</h2>

<ul>
  {#each players as player (player)}
    <li>{player}</li>
  {/each}
</ul>
