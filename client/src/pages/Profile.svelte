<script>
  import { fetchGet, fetchDelete } from "../util/fetch.js";
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { user } from "../stores/userStore.js";
  import { navigate } from "svelte-routing";

  const { userId } = $props();
  let profile = $state(null);

  onMount(async () => {
    const result = await fetchGet(`/api/profile/${userId || $user.id}`);

    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      profile = result.data;
    }
  });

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

{#if profile}
  {#if profile.id === $user.id}
    <h1>Ur profile</h1>
    <button onclick={deleteUser}>Delete User</button>
  {:else}
    <h1>{profile.username}</h1>
  {/if}

  <span>{profile.username}</span>
  <span>{profile.email}</span>
  <span>{profile.role}</span>
  <span>{profile.created_at}</span>

  
{:else}
  <p>Loading...</p>
{/if}
