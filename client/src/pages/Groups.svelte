<script>

import { onMount } from "svelte";
import { toast } from "svelte-sonner";
import { fetchGet, fetchPost } from "../util/fetch.js";

let groups = $state([]);

onMount(async () => {
    const result = await fetchGet("/api/groups");
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      groups = result.data;
    }
  });

  let name = $state("");

  async function createGroup(event) {
    event.preventDefault();
    const result = await fetchPost("/api/groups", {
      name
    });
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Group created");
    }
  }

  let inviteCode = $state("");

  async function joinGroup(event) {
    event.preventDefault();
    const result = await fetchPost("/api/groups/join", {
      inviteCode
    });
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      toast.success("Group joined");
    }
  }

</script>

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



<h1>My Groups</h1>
<table>
  <thead>
    <tr>
      <th>Group name</th>
      <th>Members</th>
      <th>Owner</th>
      <th>Invite Code</th>
      <th>Created At</th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    {#each groups as group (group.id)}
      <tr>
        <td>{group.name}</td>
        <td>{group.members}</td>
        <td>{group.owner_username}</td>
        <td>{group.invite_code}</td>
        <td>{group.created_at}</td>
      </tr>
    {/each}
  </tbody>
</table>

