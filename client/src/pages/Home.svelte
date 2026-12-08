<script>
  import io from "socket.io-client";

  const socket = io();
  let players = $state([]);

  socket.emit("join-game", 1);

  socket.on("player-updated", (list) => {
    players = list;
  });
</script>

<h2>Home</h2>

<ul>
  {#each players as player (player.id)}
    <li>{player.username}</li>
  {/each}
</ul>
