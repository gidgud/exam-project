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

<h1 class="page-name">Groups</h1>

<div class="columns">
  <div class="left-column">
    <div class="buttons">
      <form class="box" onsubmit={createGroup}>
        <p>Create group</p>
        <input
          class="text-field"
          type="text"
          placeholder="group name"
          autocomplete="name"
          bind:value={name}
          required
        />
        <button type="submit">Create group</button>
      </form>

      <form class="box" onsubmit={joinGroup}>
        <p>Join group</p>
        <input
          class="text-field"
          type="text"
          placeholder="invite code"
          autocomplete="name"
          bind:value={inviteCode}
          required
        />
        <button type="submit">Join group</button>
      </form>
    </div>
  </div>

  <div class="right-column">
    <div class="table-container">
      <table class="info-table">
        <thead>
          <tr>
            <th class="table-name" colspan="4">My Groups</th>
          </tr>
          <tr>
            <th>Group name</th>
            <th>Members</th>
            <th>Owner</th>
            <th>Invite Code</th>
          </tr>
        </thead>
        <tbody>
          {#each groups as group (group.id)}
            <tr onclick={() => goToGroup(group.id)}>
              <td>{group.name}</td>
              <td>{group.members}</td>
              <td>{group.owner_username}</td>
              <td onclick={(e) => e.stopPropagation()}>{group.invite_code}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<style>
  .box {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    width: 15rem;
    padding: 1.25rem;
    box-sizing: border-box;
    background-color: beige;
    border: 2px solid #346b68;
    border-radius: 6px;
  }

  .box p {
    margin: 0;
    text-align: center;
    font-weight: bold;
  }

  .text-field {
    width: 100%;
    box-sizing: border-box;
    padding: 8px;
    border-radius: 6px;
    border: 2px solid #346b68;
    font-size: 16px;
  }
</style>
