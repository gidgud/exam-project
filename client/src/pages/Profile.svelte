<script>
  import { fetchGet, fetchDelete } from "../util/fetch.js";
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { user } from "../stores/userStore.js";
  import { navigate } from "svelte-routing";
  import { calculateLevel } from "../util/calculateLevel.js";

  const { userId } = $props();
  let userInformation = $state(null);

  onMount(async () => {
    const result = await fetchGet(`/api/profile/${userId || $user.id}`);

    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      userInformation = result.data;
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

{#if userInformation}

  {#if userInformation.id === $user.id}

    <h1>My profile</h1>
    <span>Email: {userInformation.email}</span>

  {:else}

    <h1>{userInformation.username}</h1>

   {/if}  
 
    <span>Level: {calculateLevel(userInformation.xp)}</span>
    <span>Created: {userInformation.created_at}</span>

  {#if userInformation.id === $user.id}

    <button onclick={deleteUser}>Delete User</button>

  {/if}  

  {:else}  
  <p>Loading...</p>
{/if}