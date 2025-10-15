<script>
  // The package has an empty "exports" field which prevents deep imports
  // like "@lowlighter/matcha/dist/..." from being resolved by Vite/node.
  // Import the files directly from node_modules with relative paths instead.
  import "../../node_modules/@lowlighter/matcha/dist/matcha.css";
  import "../../node_modules/@lowlighter/matcha/dist/matcha.utilities.css";
  import {pb} from "$lib/pocketbase.js"
  let loggedIn = false
  $: loggedIn = pb.authStore.isValid
</script>

<header>
<nav>
<menu>
  <li><a href="/">Dashboard</a></li>
  {#if loggedIn}
    <li><a href="/logout">Logout</a></li>
    {:else}
    <li><a href="/login">Login</a></li>
  {/if}
</menu>
</nav>
</header>
<main>
<slot></slot>
</main>
