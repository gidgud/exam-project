<script>
import { onMount } from "svelte";

let canvas;
let ctx;
let drawing = false;
let lastX = 0;
let lastY = 0;

onMount(() => {
	ctx = canvas.getContext("2d");
});

function startDrawing(event) {
	drawing = true;
	lastX = event.offsetX;
	lastY = event.offsetY;
}

function draw(event) {
	if (!drawing) {
		return
	}
	ctx.beginPath();
	ctx.moveTo(lastX, lastY);
	ctx.lineTo(event.offsetX, event.offsetY);
	ctx.stroke();
	lastX = event.offsetX;
	lastY = event.offsetY; 
}

function stopDrawing() {
	drawing = false;
}
</script>

<canvas bind:this={canvas} width="600" height="400" onpointerdown={startDrawing} onpointermove={draw} onpointerup={stopDrawing} onpointerleave={stopDrawing}></canvas>

<style>
canvas {
	border: 1px solid black; 
	align-self: center;
}
</style>
