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
    const result = await fetchPost(`/api/groups/${groupId}/generate-new-invite-code`);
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

<div class="page">

{#if group}
<h1 class="group-name">{group.name}</h1>

<div class="columns">

<div class="left-column">

<div class="buttons">

<button onclick={() => goToGame(group.id)}>Start game</button>

<div class="invite-code">

<p>Invite Code: {group.invite_code}</p>

{#if $user?.id === group.owner_id}
  
  <button onclick={generateNewInviteCode}>Generate new invite code</button>

{/if}


</div>
  
{#if $user?.id === group.owner_id}
  <button class="red-button" onclick={deleteGroup}>Delete Group</button>
{:else}  
  <button class="red-button" onclick={() => removeFromGroup($user.id)}>Leave group</button>
{/if}

</div>

</div>


<div class="right-column">

<div class="table-container">

  <table class="members-table">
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
              <button onclick={(e) => {
              e.stopPropagation();
              removeFromGroup(member.id);
            }}>Remove</button>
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

</div>

<style>

:root {

    font-family: Arial, Helvetica, sans-serif;

}

button {

    font-family: Arial, Helvetica, sans-serif;
    border: solid black 1px;
    cursor: pointer;

}

body {
    margin: 0;
    background-color: #4D9E9A;
}

.page {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
}

.group-name {

    text-align: center;
    font-size: 40px;
    color: beige;
    -webkit-text-stroke: 1.5px #346B68;


}

.columns {

    display: flex;
    justify-content: space-evenly;
    min-height: 70vh;  
    gap: 2rem;
    

}

.left-column, .right-column {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.left-column {
    justify-content: center;
}

.buttons {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 80%;
    width: max-content;
    box-sizing: border-box;
}

.buttons p{

    font-size: 20px;
    padding: 8px 8px;

}

.buttons button{

    width: 100%;
    border-radius: 6px;
    font-size: 25px;
    padding: 8px 8px;
    background-color: beige;
    border: 2px solid #346B68;

}

.invite-code{
    
    padding: 8px 0px;
    border-radius: 6px;
    background-color: #327571;
    padding: 20px 20px;
    border: 2px solid #346B68;
}

.invite-code p{
    
    text-align: center;
    margin: 0px;
    color: beige;
    font-size: 20;

}

.invite-code button{

    font-size: 15px;

}

.buttons .red-button{

    background-color: rgb(255, 86, 86);
    border: 2px solid red;
    color: white;

}

.table-container{

    
    width: 60vw;    
    height: 100%;
    background-color: beige;
    border-radius: 6px;
    border: 2px solid #346B68;

}

.members-table {
    width: 100%;
    
    
}

.members-table .table-name {
    text-align: center;
    font-size: 24px;
    border-bottom: none;
}

.members-table th,
.members-table td {
    text-align: left;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #ddd;
    width: 33%;
}

.members-table .number-value {
    text-align: center;
}

.members-table .remove-button button {

    background-color: rgb(255, 86, 86);
    border: 2px solid red;
    color: white;
    border-radius: 6px;

}

</style>