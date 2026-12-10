<script>
  import Login from "./Login.svelte";
  import Signup from "./Signup.svelte";
</script>

<h1 class="page-name">Welcome!</h1>
<h2 class="welcome-message">Please sign up or login to play!</h2>

<div class="auth-boxes">
  <div class="sign-up-box">
    <h2>Sign up</h2>
    <Signup />
  </div>

  <div class="login-box">
    <h2>Login</h2>
    <Login />
  </div>
</div>

<style>
  .welcome-message {
    text-align: center;
    font-size: 30px;
    color: beige;
    padding-bottom: 0;
    margin-bottom: 0;
    -webkit-text-stroke: 1.5px #346b68;
  }
</style>
