import { mount } from "svelte";
import "./styles/app.css";
import "./lib/styles/tables.css";
import "./lib/styles/group-columns.css";
import "./lib/styles/buttons.css";
import "./lib/styles/header.css";
import "./lib/styles/game-columns.css";
import "./lib/styles/home-columns.css";
import App from "./App.svelte";

const app = mount(App, {
  target: document.getElementById("app"),
});

export default app;
