<script>
  import { fetchPost } from "../util/fetch.js";
  import { toast } from "svelte-sonner";
  import { navigate } from "svelte-routing";

  let username = $state("");
  let email = $state("");
  let password = $state("");

  async function signup(event) {
    event.preventDefault();
    const result = await fetchPost("/api/auth/signup", {
      username,
      email,
      password,
    });
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Account created, please log in");
      username = "";
      email = "";
      password = "";
    }
  }
</script>

<form onsubmit={signup}>
  <input
    type="text"
    placeholder="username"
    autocomplete="username"
    bind:value={username}
    required
  />
  <input
    type="email"
    placeholder="email"
    autocomplete="email"
    bind:value={email}
    required
  />
  <input
    type="password"
    placeholder="password"
    autocomplete="new-password"
    bind:value={password}
    required
  />
  <button type="submit">Sign up</button>
</form>
