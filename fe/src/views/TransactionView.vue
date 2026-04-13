<script setup lang="ts">
import { onMounted, ref } from 'vue'
import TransactionFormModal from '@/components/TransactionFormModal.vue'
import ConfirmDialog from '@/components/removeDialog.vue'
import {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  type Transaction,
  type TransactionPayload,
} from '@/services/transactionService'
import { getClients, type Client } from '@/services/clientService'

const transactions = ref<Transaction[]>([])
const clients = ref<Client[]>([])

const loading = ref(false)
const formLoading = ref(false)

const isFormOpen = ref(false)
const isDeleteOpen = ref(false)

const selectedTransaction = ref<Transaction | null>(null)
const deleteTarget = ref<Transaction | null>(null)

const formatDate = (value: string) => new Date(value).toLocaleDateString('id-ID')

const formatCurrency = (value: string) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value))

const load = async () => {
  loading.value = true
  try {
    const [trxData, clientData] = await Promise.all([getTransactions(), getClients()])
    transactions.value = trxData
    clients.value = clientData
  } finally {
    loading.value = false
  }
}

onMounted(load)

const openCreate = () => {
  selectedTransaction.value = null
  isFormOpen.value = true
}

const openEdit = async (transaction: Transaction) => {
  formLoading.value = true
  try {
    const detail = await getTransactionById(transaction.id)
    selectedTransaction.value = detail
    isFormOpen.value = true
  } finally {
    formLoading.value = false
  }
}

const save = async (payload: TransactionPayload) => {
  formLoading.value = true
  try {
    if (selectedTransaction.value) {
      await updateTransaction(selectedTransaction.value.id, payload)
    } else {
      await createTransaction(payload)
    }

    isFormOpen.value = false
    selectedTransaction.value = null
    await load()
  } finally {
    formLoading.value = false
  }
}

const openDelete = (transaction: Transaction) => {
  deleteTarget.value = transaction
  isDeleteOpen.value = true
}

const confirmDelete = async () => {
  if (!deleteTarget.value) return

  loading.value = true
  try {
    await deleteTransaction(deleteTarget.value.id)
    isDeleteOpen.value = false
    deleteTarget.value = null
    await load()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="p-6">
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl font-bold">Transaction</h1>
      <button class="rounded bg-black px-4 py-2 text-white" @click="openCreate">
        Tambah
      </button>
    </div>

    <div v-if="loading">Loading...</div>

    <div v-else class="overflow-x-auto rounded-xl border bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-gray-100">
          <tr>
            <th class="p-3 text-left">Invoice</th>
            <th class="p-3 text-left">Client</th>
            <th class="p-3 text-left">Tanggal</th>
            <th class="p-3 text-left">Amount</th>
            <th class="p-3 text-left">Paid</th>
            <th class="p-3 text-left">Remaining</th>
            <th class="p-3 text-left">Status</th>
            <th class="p-3 text-left">Plan</th>
            <th class="p-3 text-left">Notes</th>
            <th class="p-3 text-left">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="trx in transactions" :key="trx.id" class="border-t">
            <td class="p-3 font-medium">{{ trx.invoiceNumber }}</td>
            <td class="p-3">{{ trx.client?.name }}</td>
            <td class="p-3">{{ formatDate(trx.transactionDate) }}</td>
            <td class="p-3">{{ formatCurrency(trx.transactionAmount) }}</td>
            <td class="p-3">{{ formatCurrency(trx.paidAmount) }}</td>
            <td class="p-3">{{ formatCurrency(trx.remainingAmount) }}</td>
            <td class="p-3">{{ trx.status }}</td>
            <td class="p-3">{{ trx.receivablePlan ? trx.receivablePlan.planType : '-' }}</td>
            <td class="p-3">{{ trx.notes || '-' }}</td>
            <td class="p-3">
              <div class="flex gap-2">
                <button
                  class="rounded border px-3 py-1"
                  @click="openEdit(trx)"
                >
                  Edit
                </button>
                <button
                  class="rounded bg-red-600 px-3 py-1 text-white"
                  @click="openDelete(trx)"
                >
                  Hapus
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="transactions.length === 0">
            <td colspan="10" class="p-6 text-center text-gray-500">
              Belum ada data transaction
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <TransactionFormModal
      v-model:open="isFormOpen"
      :transaction="selectedTransaction"
      :clients="clients"
      :loading="formLoading"
      @save="save"
    />

    <ConfirmDialog
      v-model:open="isDeleteOpen"
      title="Hapus Transaction"
      :message="`Yakin ingin menghapus transaction ${deleteTarget?.invoiceNumber ?? ''}?`"
      @confirm="confirmDelete"
    />
  </div>
</template>