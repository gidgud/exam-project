<script>
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { fetchGet, fetchDelete } from "../util/fetch.js";
  import { user } from "../stores/userStore.js";
  import { navigate } from "svelte-routing";
  import { calculateLevel } from "../util/calculateLevel.js";

  const { groupId } = $props();

  let group = $state(null);
  let members = $state([]);

  async function loadGroupDetails() {
    const [groupResult, usersResult] = await Promise.all([
      fetchGet(`/api/groups/${groupId}`),
      fetchGet(`/api/groups/${groupId}/users`),
    ]);

    if (groupResult.errorMessage) {
      toast.error(groupResult.errorMessage);
    } else {
      group = groupResult.data;
    }

    if (usersResult.errorMessage) {
      toast.error(usersResult.errorMessage);
    } else {
      members = usersResult.data;
    }
  }

  onMount(loadGroupDetails);

  async function deleteGroup() {
    const result = await fetchDelete(`/api/groups/${groupId}`);
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Group deleted");
      navigate("/groups");
    }
  }

  async function removeFromGroup() {
    const result = await fetchDelete(
      `/api/groups/${groupId}/users/${$user.id}`,
    );
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Left group");
      navigate("/groups");
    }
  }

  function goToGame(groupId) {
    navigate(`/game/${groupId}`);
  }

  function goToProfile(userId) {
    navigate(`/profile/${userId}`);
  }
</script>

<button onclick={deleteGroup}>Delete Group</button>
<button onclick={() => goToGame(group.id)}>Start game</button>

{#if group}
  <h1>{group.name}</h1>

  <table>
    <thead>
      <tr>
        <th>Username</th>
        <th>Group Wins</th>
        <th>Group Games</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      {#each members as member (member.id)}
        <tr onclick={() => goToProfile(member.id)}>
          <td>{member.username} ({calculateLevel(member.xp)})</td>
          <td>{member.group_wins}</td>
          <td>{member.group_games}</td>
          <td>
            {#if member.id !== group.owner_id && $user?.id === group.owner_id}
              <button onclick={() => removeFromGroup(member.id)}>Remove</button>
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
