<script>
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { fetchGet, fetchPost, fetchDelete } from "../util/fetch.js";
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

  async function generateNewInviteCode() {
    const result = await fetchPost(
      `/api/groups/${groupId}/generate-new-invite-code`,
    );
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("New invite code generated.");
      group.invite_code = result.data;
    }
  }

  async function removeFromGroup(memberId) {
    const result = await fetchDelete(
      `/api/groups/${groupId}/users/${memberId}`,
    );
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else if (memberId === $user.id) {
      toast.success("Left group");
      navigate("/groups");
    } else {
      toast.success("User removed from group");
      loadGroupDetails();
    }
  }

  function goToGame() {
    navigate(`/game/${groupId}`);
  }

  function goToProfile(userId) {
    navigate(`/profile/${userId}`);
  }
</script>

{#if group}
  <h1 class="page-name">{group.name}</h1>

  <div class="columns">
    <div class="left-column">
      <div class="buttons">
        <button onclick={() => goToGame(group.id)}>Start game</button>

        <div class="invite-code">
          <p>Invite Code: {group.invite_code}</p>

          {#if $user?.id === group.owner_id}
            <button onclick={generateNewInviteCode}
              >Generate new invite code</button
            >
          {/if}
        </div>

        {#if $user?.id === group.owner_id}
          <button class="red-button" onclick={deleteGroup}>Delete Group</button>
        {:else}
          <button class="red-button" onclick={() => removeFromGroup($user.id)}
            >Leave group</button
          >
        {/if}
      </div>
    </div>

    <div class="right-column">
      <div class="table-container">
        <table class="info-table">
          <thead>
            <tr>
              <th class="table-name" colspan="3">Members</th>
            </tr>
            <tr>
              <th>Username</th>
              <th class="number-value">Group Wins</th>
              <th class="number-value">Group Games</th>
              <th class="remove-button"></th>
            </tr>
          </thead>
          <tbody>
            {#each members as member (member.id)}
              <tr onclick={() => goToProfile(member.id)}>
                <td>{member.username} ({calculateLevel(member.xp)})</td>
                <td class="number-value">{member.group_wins}</td>
                <td class="number-value">{member.group_games}</td>
                <td class="remove-button">
                  {#if member.id !== group.owner_id && $user?.id === group.owner_id}
                    <button
                      onclick={(e) => {
                        e.stopPropagation();
                        removeFromGroup(member.id);
                      }}>Remove</button
                    >
                  {/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>
{/if}

<style>
  .invite-code {
    padding: 8px 0px;
    border-radius: 6px;
    background-color: #327571;
    padding: 20px 20px;
    border: 2px solid #346b68;
  }

  .invite-code p {
    text-align: center;
    margin: 0px;
    color: beige;
    font-size: 20;
  }

  .buttons .red-button {
    background-color: rgb(255, 86, 86);
    border: 2px solid red;
    color: white;
  }

  .buttons button {
    font-size: 24px;
  }

  .invite-code button {
    font-size: 16px;
  }
</style>
