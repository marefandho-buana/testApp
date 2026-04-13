<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  type Client,
} from '@/services/clientService'

import ClientFormModal from '@/components/clientFormModal.vue'
import ConfirmDialog from '@/components/removeDialog.vue'

const clients = ref<Client[]>([])

const modalOpen = ref(false)
const deleteOpen = ref(false)

const formName = ref('')
const editId = ref<string | null>(null)
const deleteId = ref<string | null>(null)

const load = async () => {
  clients.value = await getClients()
}

onMounted(load)

const openCreate = () => {
  formName.value = ''
  editId.value = null
  modalOpen.value = true
}

const openEdit = (c: Client) => {
  formName.value = c.name
  editId.value = c.id
  modalOpen.value = true
}

const save = async (name: string) => {
  if (editId.value) {
    await updateClient(editId.value, { name })
  } else {
    await createClient({ name })
  }

  modalOpen.value = false
  await load()
}

const openDelete = (c: Client) => {
  deleteId.value = c.id
  deleteOpen.value = true
}

const confirmDelete = async () => {
  if (!deleteId.value) return
  await deleteClient(deleteId.value)
  deleteOpen.value = false
  await load()
}
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between mb-4">
      <h1 class="text-xl font-bold">Client</h1>
      <button class="bg-black text-white px-4 py-2" @click="openCreate">
        Tambah
      </button>
    </div>

    <table class="w-full border border-collapse border-gray-400">
      <thead>
        <tr class="bg-gray-100">
          <th class="p-2 text-left border border-gray-300">No</th>
          <th class="p-2 text-left border border-gray-300">Nama</th>
          <th class="p-2 border border-gray-300 text-center">Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(c, index) in clients" :key="c.id">
          <td class="p-2 border border-gray-300">{{ index + 1 }}</td>
          <td class="p-2 border border-gray-300">{{ c.name }}</td>
          <td class="p-2 border border-gray-300 grid grid-cols-2 gap-3">
            <button class="button bg-green-600 hover:bg-gray-600 p-1" 
            @click="openEdit(c)" type="button">Edit</button>
            <button class="button bg-red-600 text-white hover:bg-gray-600 p-1" @click="openDelete(c)" type="button">Hapus</button>
          </td>
        </tr>
      </tbody>
    </table>

    <ClientFormModal
      v-model:open="modalOpen"
      :name="formName"
      @save="save"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      @confirm="confirmDelete"
    />
  </div>
</template>