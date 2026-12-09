<script>
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { fetchGet, fetchPost } from "../util/fetch.js";
  import { navigate } from "svelte-routing";

  let groups = $state([]);

  async function loadGroups() {
    const result = await fetchGet("/api/groups");
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      groups = result.data;
    }
  }

  onMount(loadGroups);

  let name = $state("");

  async function createGroup(event) {
    event.preventDefault();
    const result = await fetchPost("/api/groups", {
      name,
    });
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Group created");
      await loadGroups();
    }
  }

  let inviteCode = $state("");

  async function joinGroup(event) {
    event.preventDefault();
    const result = await fetchPost("/api/groups/join", {
      inviteCode,
    });
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Group joined");
      await loadGroups();
    }
  }

  function goToGroup(groupId) {
    navigate(`/groups/${groupId}`);
  }
</script>

<h1>My Groups</h1>

<form onsubmit={createGroup}>
  <input
    type="text"
    placeholder="group name"
    autocomplete="name"
    bind:value={name}
    required
  />
  <button type="submit">Create group</button>
</form>

<form onsubmit={joinGroup}>
  <input
    type="text"
    placeholder="invite code"
    autocomplete="name"
    bind:value={inviteCode}
    required
  />
  <button type="submit">Join group</button>
</form>

<div class="table-container">
<table class="groups-table">
  <thead>
    <tr>
      <th class="table-name" colspan="3">My Groups</th>
    </tr>
    <tr>
      <th>Group name</th>
      <th>Members</th>
      <th>Owner</th>
      <th>Invite Code</th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    {#each groups as group (group.id)}
      <tr onclick={() => goToGroup(group.id)} style="cursor: pointer;">
        <td>{group.name}</td>
        <td>{group.members}</td>
        <td>{group.owner_username}</td>
        <td onclick={(e) => e.stopPropagation()} style="cursor: default"
          >{group.invite_code}</td
        >
        <td> </td>
      </tr>
    {/each}
  </tbody>
</table>
</div>

<style>


  
</style>