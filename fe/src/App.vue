<script setup lang="ts">
</script>

<template>
  <nav class="p-4 bg-gray-100 flex gap-4">
    <RouterLink to="/">Home</RouterLink>
    <RouterLink to="/client">Client</RouterLink>
    <RouterLink to="/transaction">Transaction</RouterLink>
    <RouterLink to="/receivable">Daftar Piutang</RouterLink>
     <RouterLink to="/receivable-card">Kartu Piutang</RouterLink>
  </nav>

  <RouterView />
</template>