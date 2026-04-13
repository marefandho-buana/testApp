<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ReceivableCardPaymentModal from '@/components/ReceivableCardPaymentModal.vue'
import {
  getReceivableCards,
  payReceivableCard,
  type ReceivableCard,
  type ReceivableCardPaymentPayload,
} from '@/services/receivableCardService'

const cards = ref<ReceivableCard[]>([])
const loading = ref(false)
const error = ref('')

const paymentLoading = ref(false)
const isPaymentOpen = ref(false)
const selectedCard = ref<ReceivableCard | null>(null)

const loadCards = async () => {
  loading.value = true
  error.value = ''

  try {
    cards.value = await getReceivableCards()
  } catch (err) {
    console.error(err)
    error.value = 'Gagal memuat data kartu piutang'
  } finally {
    loading.value = false
  }
}

onMounted(loadCards)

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

const openPaymentModal = (card: ReceivableCard) => {
  selectedCard.value = card
  isPaymentOpen.value = true
}

const savePayment = async (payload: ReceivableCardPaymentPayload) => {
  if (!selectedCard.value) return

  paymentLoading.value = true

  try {
    await payReceivableCard(selectedCard.value.id, payload)
    isPaymentOpen.value = false
    selectedCard.value = null
    alert('Pembayaran berhasil ditambahkan')
    await loadCards()
  } catch (err) {
    console.error(err)
    alert('Gagal menambahkan pembayaran')
  } finally {
    paymentLoading.value = false
  }
}
</script>

<template>
  <section class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Kartu Piutang</h1>
      <p class="text-sm text-gray-500">Daftar kartu piutang</p>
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
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Periode</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Billing Date</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Due Date</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Paid</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Remaining</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
              <th class="px-4 py-3 text-left font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="card in cards"
              :key="card.id"
              class="border-t border-gray-100"
            >
              <td class="px-4 py-3 font-medium">
                {{ card.client.name }}
              </td>
              <td class="px-4 py-3">
                {{ card.periodNo }}
              </td>
              <td class="px-4 py-3">
                {{ formatDate(card.billingDate) }}
              </td>
              <td class="px-4 py-3">
                {{ formatDate(card.dueDate) }}
              </td>
              <td class="px-4 py-3">
                {{ formatCurrency(card.paidAmount) }}
              </td>
              <td class="px-4 py-3">
                {{ formatCurrency(card.remainingAmount) }}
              </td>
              <td class="px-4 py-3">
                {{ card.status }}
              </td>
              <td class="px-4 py-3">
                <button
                  type="button"
                  class="rounded-lg bg-black px-3 py-2 text-xs text-white"
                  @click="openPaymentModal(card)"
                >
                  Lakukan Pembayaran
                </button>
              </td>
            </tr>

            <tr v-if="cards.length === 0">
              <td colspan="10" class="px-4 py-6 text-center text-gray-500">
                Belum ada data kartu piutang
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ReceivableCardPaymentModal
      v-model:open="isPaymentOpen"
      :card="selectedCard"
      :loading="paymentLoading"
      @save="savePayment"
    />
  </section>
</template>