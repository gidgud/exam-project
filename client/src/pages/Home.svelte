<script>
  import io from "socket.io-client";
  import DrawingCanvas from "../components/DrawingCanvas.svelte";

  const socket = io();
  let players = $state([]);
  let warning = $state("");
  let roundInfo = $state("");

  socket.emit("join-game", 1);

  socket.on("player-updated", (list) => {
    players = list;
  });

  socket.on("join-game-error", (data) => {
    warning = data.errorMessage;
  });

  socket.on("your-turn", (word) => {
    roundInfo = "Draw: " + word;
  });

  socket.on("round-started", (message) => {
    roundInfo =
      message.drawer +
      " is drawing " +
      " hint " +
      "_".repeat(message.wordLength);
  });

  function startRound() {
    socket.emit("start-round");
  }
</script>

<h2>Home</h2>
<button onclick={startRound}>Start round</button>
<p>{roundInfo}</p>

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
