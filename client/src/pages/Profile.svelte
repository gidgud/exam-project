<script>
  import { fetchGet } from "../util/fetch.js";
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";

  let profile = $state(null);

  onMount(async () => {
    const result = await fetchGet("/api/profile");

    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      profile = result.data;
    }
  });
</script>

{#if profile}
  <h1>Ur profile</h1>
  <span>{profile.username}</span>
  <span>{profile.email}</span>
  <span>{profile.role}</span>
  <span>{profile.created_at}</span>
{:else}
  <p>Loading</p>
{/if}
