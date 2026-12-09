<script>
  import { user, authChecked } from "./stores/userStore.js";
  import { onMount } from "svelte";
  import { Router, Route, Link, navigate } from "svelte-routing";
  import Home from "./pages/Home.svelte";
  import Login from "./pages/Login.svelte";
  import { Toaster, toast } from "svelte-sonner";
  import { fetchPost, fetchDelete } from "./util/fetch.js";
  import Signup from "./pages/Signup.svelte";
  import Profile from "./pages/Profile.svelte";
  import Admin from "./pages/Admin.svelte";
  import Groups from "./pages/Groups.svelte";
  import GroupDetails from "./pages/GroupDetails.svelte";
  import Game from "./pages/Game.svelte";

  onMount(async () => {
    const response = await fetch("/api/auth/me");
    if (response.ok) {
      const result = await response.json();
      user.set(result.data);
    }
    authChecked.set(true);
  });

  async function logout() {
    const result = await fetchPost("/api/auth/logout");

    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      user.set(null);
      toast.success("Logged out!");
      navigate("/");
    }
  }

  async function deleteUser() {
    const result = await fetchDelete("/api/users");

    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      user.set(null);
      toast.success("User Deleted!");
      navigate("/");
    }
  }
</script>

<h1>Draw and Guess</h1>

<Router>
  <nav>
    <Link to="/">Home</Link>

    {#if $user}
      <span>Welcome {$user.username} </span>
      <button onclick={logout}>Logout</button>
      <button onclick={deleteUser}>Delete User</button>
      <Link to="/profile">Profile</Link>
      <Link to="/groups">Groups</Link>

      {#if $user.role === "admin"}
        <Link to="/admin">Admin</Link>
      {/if}
    {:else}
      <Link to="/login">Login</Link>
      <Link to="/signup">Sign Up</Link>
    {/if}
  </nav>

  <Route path="/"><Home /></Route>
  <Route path="/login"><Login /></Route>
  <Route path="/signup"><Signup /></Route>
  <Route path="/profile">
    {#if !$authChecked}
      <p>Loading</p>
    {:else if $user}
      <Profile />
    {:else}
      <Login />
    {/if}
  </Route>

  <Route path="/groups">
    {#if !$authChecked}
      <p>Loading</p>
    {:else if $user}
      <Groups />
    {:else}
      <Login />
    {/if}
  </Route>

  <Route path="/groups/:groupId" let:params>
    {#if !$authChecked}
      <p>Loading</p>
    {:else if $user}
      <GroupDetails groupId={params.groupId} />
    {:else}
      <Login />
    {/if}
  </Route>

  <Route path="/game/:groupId" let:params>
    {#if !$authChecked}
      <p>Loading</p>
    {:else if $user}
      <Game groupId={params.groupId} />
    {:else}
      <Login />
    {/if}
  </Route>

  <Route path="/admin">
    {#if !$authChecked}
      <p>Loading</p>
    {:else if $user?.role === "admin"}
      <Admin />
    {:else if $user}
      <p>Admins only</p>
    {:else}
      <Login />
    {/if}
  </Route>
</Router>

<Toaster />
