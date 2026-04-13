<script setup lang="ts">
const open = defineModel<boolean>('open')

const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <div v-if="open" class="fixed inset-0 bg-black/40 flex items-center justify-center">
    <div class="bg-white p-6 w-80">
      <p class="mb-4">Yakin hapus?</p>

      <div class="flex justify-end gap-2">
        <button @click="open = false">Batal</button>
        <button class="bg-red-600 text-white px-3 py-1" @click="emit('confirm')">
          Hapus
        </button>
      </div>
    </div>
  </div>
</template>