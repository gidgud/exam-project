<script>
  import { onMount } from "svelte";

  let canvas;
  let ctx;
  let drawing = false;
  let lastX = 0;
  let lastY = 0;
  const { socket } = $props();

  onMount(() => {
    ctx = canvas.getContext("2d");
    socket.on("draw-line", drawLine);
    socket.on("draw-history", drawHistory);
    socket.on("your-turn", clearCanvas);
    socket.on("round-started", clearCanvas);
    return () => {
      socket.off("draw-line", drawLine);
      socket.off("draw-history", drawHistory);
      socket.off("your-turn", clearCanvas);
      socket.off("round-started", clearCanvas);
    };
  });

  function startDrawing(event) {
    drawing = true;
    lastX = event.offsetX;
    lastY = event.offsetY;
  }

  function drawLine(line) {
    ctx.beginPath();
    ctx.moveTo(line.fromX, line.fromY);
    ctx.lineTo(line.toX, line.toY);
    ctx.stroke();
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function drawHistory(lines) {
    lines.forEach(drawLine);
  }

  function draw(event) {
    if (!drawing) {
      return;
    }
    const line = {
      fromX: lastX,
      fromY: lastY,
      toX: event.offsetX,
      toY: event.offsetY,
    };
    drawLine(line);
    lastX = event.offsetX;
    lastY = event.offsetY;
    socket.emit("draw-line", line);
  }

  function stopDrawing() {
    drawing = false;
  }
</script>

<canvas
  bind:this={canvas}
  width="600"
  height="400"
  onpointerdown={startDrawing}
  onpointermove={draw}
  onpointerup={stopDrawing}
  onpointerleave={stopDrawing}
></canvas>

<style>
  canvas {
    border: 1px solid black;
    align-self: center;
  }
</style>
