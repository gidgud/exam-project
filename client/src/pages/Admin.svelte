<script>
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { fetchGet } from "../util/fetch.js";

  let users = $state([]);

  onMount(async () => {
    const result = await fetchGet("/api/users");
    if (result.errorMessage) {
      toast.error(result.errorMessage);
    } else {
      users = result.data;
    }
  });
</script>

<h1>Users</h1>
<table>
  <thead>
    <tr>
      <th>Username</th>
      <th>Email</th>
      <th>Role</th>
      <th>Created At</th>
    </tr>
  </thead>
  <tbody>
    {#each users as user (user.id)}
      <tr>
        <td>{user.username}</td>
        <td>{user.email}</td>
        <td>{user.role}</td>
        <td>{user.created_at}</td>
      </tr>
    {/each}
  </tbody>
</table>
