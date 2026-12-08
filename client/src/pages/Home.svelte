<script>
  import io from "socket.io-client";
  import DrawingCanvas from "../components/DrawingCanvas.svelte";

  const socket = io();
  let players = $state([]);
  let warning = $state("");

  socket.emit("join-game", 1);

  socket.on("player-updated", (list) => {
    players = list;
  });

  socket.on("join-game-error", (data) => {
    warning = data.errorMessage;
  });
</script>

<h2>Home</h2>

{#if !warning}
  <ul>
    {#each players as player (player.id)}
      <li>{player.username}</li>
    {/each}
  </ul>
{:else}
  <p>{warning}</p>
{/if}

<DrawingCanvas {socket} />
