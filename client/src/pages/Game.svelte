<script>
  import io from "socket.io-client";
  import DrawingCanvas from "../components/DrawingCanvas.svelte";
  import { onDestroy } from "svelte";
  import { Link } from "svelte-routing";

  const { groupId } = $props();
  const socket = io();
  let players = $state([]);
  let warning = $state("");
  let roundInfo = $state("");
  const messages = $state([]);
  let guessText = $state("");
  let scores = $state([]);
  let secondsLeft = $state(0);
  let gameRunning = $state(false);
  let interval = null;

  onDestroy(() => {
    socket.disconnect();
    clearInterval(interval);
  });

  socket.emit("join-game", groupId);

  socket.on("player-updated", (list) => {
    players = list;
  });

  socket.on("join-game-error", (data) => {
    warning = data.errorMessage;
  });

  socket.on("your-turn", (word) => {
    roundInfo = "Draw: " + word;
    gameRunning = true;
  });

  socket.on("round-started", (message) => {
    roundInfo = message.drawer + " is drawing, hint: " + message.hint;
    gameRunning = true;
  });

  socket.on("timer-started", (data) => {
    const endsAt = Date.now() + data.msLeft;
    clearInterval(interval);
    interval = setInterval(() => {
      secondsLeft = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    }, 250);
  });

  socket.on("chat-message", (message) => {
    messages.push(message.username + " guessed: " + message.text);
  });

  socket.on("correct-guess", (message) => {
    messages.push(message.username + " guessed the word!");
  });

  socket.on("scores-updated", (list) => {
    scores = list;
  });

  socket.on("round-ended", (data) => {
    roundInfo = "The word was: " + data.word;
    clearInterval(interval);
    secondsLeft = 0;
  });

  socket.on("game-ended", (data) => {
    if (data.winners.length === 0) {
      roundInfo = "Game over! No winner";
    } else if (data.winners.length === 1) {
      roundInfo = "Game over! Winner: " + data.winners[0];
    } else {
      roundInfo = "Game over! Tie: " + data.winners.join(", ");
    }
    gameRunning = false;
  });

  function startGame() {
    socket.emit("start-game");
  }

  function guess(event) {
    event.preventDefault();
    socket.emit("guess", guessText);
    guessText = "";
  }
</script>

{#if warning}
  <p>{warning}</p>
  <Link to="/groups">Back to groups</Link>
{:else}
  <p class="round-info">{roundInfo}</p>

  <div class="game-columns">
    <div class="game-column-left">
      <p>Players in lobby</p>

      <ul>
        {#each players as player (player.id)}
          <li>{player.username}</li>
        {/each}
      </ul>

      {#if !gameRunning}
        <button onclick={startGame}>Start game</button>
      {/if}

      <ul>
        {#each scores as score (score.username)}
          <li>{score.username}: {score.points}</li>
        {/each}
      </ul>

      {#each messages as message, index (index)}
        <p>{message}</p>
      {/each}
    </div>

    <div class="game-column-middle">
      {#if secondsLeft > 0}
        <p class="timer">{secondsLeft}s left</p>
      {/if}

      <DrawingCanvas {socket} />
    </div>

    <div class="game-column-right">
      <form class="chat-button" onsubmit={guess}>
        <input bind:value={guessText} />
        <button type="submit">Send</button>
      </form>
    </div>
  </div>
{/if}

<style>

  .timer {
    background-color: white;
    padding: 3px;
    border-radius: 6px;
  }

</style>