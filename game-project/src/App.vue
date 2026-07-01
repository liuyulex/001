<template>
  <div id="app-root">
    <router-view />
  </div>
</template>

<script setup>
</script>

<style>
*{ margin:0; padding:0; box-sizing:border-box; user-select:none; -webkit-user-select:none }
input, textarea, [contenteditable]{ user-select:text; -webkit-user-select:text }
html, body{ 
  font-family:-apple-system,'Segoe UI',sans-serif; background:#0a0a14; color:#e2e8f0;
  width:100%; height:100%; overflow:auto;
}
#app-root{ min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; }
</style>
