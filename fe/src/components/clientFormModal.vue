<script setup lang="ts">
import { ref, watch } from 'vue'

const open = defineModel<boolean>('open')

const props = defineProps<{
  name: string
}>()

const emit = defineEmits<{
  save: [name: string]
}>()

const localName = ref('')

watch(
  () => props.name,
  (val) => {
    localName.value = val || ''
  },
  { immediate: true }
)

const submit = () => {
  if (!localName.value) return alert('Nama wajib')
  emit('save', localName.value)
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 bg-black/40 flex items-center justify-center">
    <div class="bg-white p-6 w-80">
      <h2 class="mb-4">Form Client</h2>

      <input v-model="localName" class="border w-full p-2 mb-4" />

      <div class="flex justify-end gap-2">
        <button @click="open = false">Batal</button>
        <button class="bg-black text-white px-3 py-1" @click="submit">
          Simpan
        </button>
      </div>
    </div>
  </div>
</template>