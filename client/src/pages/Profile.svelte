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
    if (
      !confirm(
        "Delete your account? All groups you own and the other members scoreboards in them will be deleted aswell.",
      )
    ) {
      return;
    }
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

<h1 class="page-name">Profile</h1>

<div class="profile">
  {#if userInformation}
    <div class="profile-info">
      <h1>
        {userInformation.id === $user.id
          ? "My profile"
          : userInformation.username}
      </h1>

      <table class="profile-table">
        <tbody>
          {#if userInformation.id === $user.id}
            <tr>
              <td class="label">Email</td>
              <td class="value">{userInformation.email}</td>
            </tr>
          {/if}
          <tr>
            <td class="label">Level</td>
            <td class="value">{calculateLevel(userInformation.xp)}</td>
          </tr>
          <tr>
            <td class="label">Created</td>
            <td class="value">{userInformation.created_at}</td>
          </tr>
        </tbody>
      </table>

      {#if userInformation.id === $user.id}
        <button class="red-button" onclick={deleteUser}>Delete User</button>
      {/if}
    </div>
  {:else}
    <p>Loading...</p>
  {/if}
</div>

<style>
  .profile {
    display: flex;
    text-align: center;
    justify-content: center;
    align-items: center;
    padding-top: 20px;
  }

  .profile h1 {
    text-align: center;
    margin: 0%;
    padding: 0%;
    font-size: 40px;
  }

  .profile-info {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 60%;
    padding: 1.5rem;
    box-sizing: border-box;
    background-color: beige;
    border: 2px solid #346b68;
    border-radius: 6px;
    text-align: left;
  }

  .profile-info {
    font-size: 40px;
    align-items: center;
  }

  .profile-table td {
    padding: 0.1rem 2rem;
  }

  .profile-info .red-button {
    background-color: rgb(255, 86, 86);
    border: 2px solid red;
    color: white;
    border-radius: 6px;
  }
</style>
