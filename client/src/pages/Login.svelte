<script>
  import { user } from "../stores/userStore.js";
  import { navigate } from "svelte-routing";
  import { toast } from "svelte-sonner";

  let identifier = $state("");
  let password = $state("");

  async function handleSubmit(event) {
    event.preventDefault();

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const result = await response.json();
    if (response.ok) {
      user.set(result.data);
      toast.success("Logged in!");
      navigate("/");
    } else {
      toast.error(result.errorMessage);
    }
  }
</script>

<form onsubmit={handleSubmit}>
  <input
    type="text"
    placeholder="username/email"
    autocomplete="username"
    bind:value={identifier}
    required
  />
  <input
    type="password"
    placeholder="password"
    autocomplete="current-password"
    bind:value={password}
    required
  />
  <button type="submit">Login</button>
</form>
