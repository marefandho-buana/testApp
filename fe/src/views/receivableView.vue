<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  getReceivables,
  generateReceivableCards,
  type ReceivablePlan,
} from '@/services/receivableService'
import type { AxiosError } from 'axios'

const receivables = ref<ReceivablePlan[]>([])
const loading = ref(false)
const generatingId = ref<string | null>(null)
const error = ref('')

const loadReceivables = async () => {
  loading.value = true
  error.value = ''

  try {
    receivables.value = await getReceivables()
  } catch (err) {
    console.error(err)
    error.value = 'Gagal memuat data piutang'
  } finally {
    loading.value = false
  }
}

onMounted(loadReceivables)

const formatDate = (value: string | null) => {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('id-ID')
}

const formatCurrency = (value: string | number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

const handleGenerate = async (item: ReceivablePlan) => {
  generatingId.value = item.id

  try {
    await generateReceivableCards(item.id)

    alert('Kartu piutang berhasil digenerate')
    await loadReceivables()
  } catch (err) {
    const error = err as AxiosError<{ message?: string }>
    const message = error.response?.data?.message || error.message || ''

    if (message.includes('already generated')) {
      alert('Kartu piutang sudah pernah digenerate')
      return
    }

    alert('Gagal generate kartu piutang')
  } finally {
    generatingId.value = null
  }
}
</script>

<template>
  <section class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Daftar Piutang</h1>
      <p class="text-sm text-gray-500">Daftar receivable plan aktif</p>
    </div>

    <div
      v-if="loading"
      class="rounded-lg border border-gray-200 bg-white p-4"
    >
      Loading data...
    </div>

    <div
      v-else-if="error"
      class="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600"
    >
      {{ error }}
    </div>

    <div
      v-else
      class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
    >
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Client</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Tanggal</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Terbayar</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Sisa</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Plan Type</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Tenor</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Installment</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in receivables"
              :key="item.id"
              class="border-t border-gray-100"
            >
              <td class="px-4 py-3 font-medium">
                {{ item.transaction.client.name }}
              </td>
              <td class="px-4 py-3">
                {{ formatDate(item.transaction.transactionDate) }}
              </td>
              <td class="px-4 py-3">
                {{ formatCurrency(item.transaction.paidAmount) }}
              </td>
              <td class="px-4 py-3">
                {{ formatCurrency(item.transaction.remainingAmount) }}
              </td>
              <td class="px-4 py-3 uppercase">
                {{ item.planType }}
              </td>
              <td class="px-4 py-3">
                {{ item.tenorCount }}
              </td>
              <td class="px-4 py-3">
                {{ formatCurrency(item.installmentAmount) }}
              </td>
              <td class="px-4 py-3">
                {{ item.status }}
              </td>
              <td class="px-4 py-3">
                <button
                  class="rounded bg-black px-3 py-2 text-xs text-white disabled:opacity-50"
                  :disabled="generatingId === item.id"
                  @click="handleGenerate(item)"
                >
                  {{
                    generatingId === item.id
                      ? 'Generating...'
                      : 'Generate Kartu'
                  }}
                </button>
              </td>
            </tr>

            <tr v-if="receivables.length === 0">
              <td colspan="12" class="px-4 py-6 text-center text-gray-500">
                Belum ada data piutang
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>