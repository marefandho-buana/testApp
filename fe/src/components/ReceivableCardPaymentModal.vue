<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type {
  ReceivableCard,
  ReceivableCardPaymentPayload,
} from '@/services/receivableCardService'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  card: ReceivableCard | null
  loading?: boolean
}>()

const emit = defineEmits<{
  save: [payload: ReceivableCardPaymentPayload]
}>()

const form = reactive<ReceivableCardPaymentPayload>({
  paymentDate: '',
  paymentMethod: '',
  referenceNumber: '',
  notes: '',
})

const resetForm = () => {
  form.paymentDate = ''
  form.paymentMethod = ''
  form.referenceNumber = ''
  form.notes = ''
}

watch(open, (value) => {
  if (value) {
    resetForm()
    const today = new Date().toISOString().slice(0, 10)
    form.paymentDate = today
  }
})

const title = computed(() => {
  if (!props.card) return 'Tambahkan Pembayaran'
  return `Pembayaran Kartu Piutang Periode ${props.card.periodNo}`
})

const submit = () => {
  if (!form.paymentDate) return alert('Payment date wajib diisi')
  if (!form.paymentMethod.trim()) return alert('Payment method wajib diisi')
  if (!form.referenceNumber.trim()) return alert('Reference number wajib diisi')
  if (!form.notes.trim()) return alert('Notes wajib diisi')

  emit('save', {
    paymentDate: form.paymentDate,
    paymentMethod: form.paymentMethod.trim(),
    referenceNumber: form.referenceNumber.trim(),
    notes: form.notes.trim(),
  })
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
  >
    <div class="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg">
      <h2 class="mb-2 text-xl font-semibold">{{ title }}</h2>

      <p v-if="card" class="mb-4 text-sm text-gray-500">
        {{ card.client.name }} • {{ card.periodNo }} • Sisa
        {{ new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(card.remainingAmount)) }}
      </p>

      <div class="grid grid-cols-1 gap-4">
        <div>
          <label class="mb-1 block text-sm font-medium">Payment Date</label>
          <input
            v-model="form.paymentDate"
            type="date"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Payment Method</label>
          <input
            v-model="form.paymentMethod"
            type="text"
            placeholder="cash / transfer"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Reference Number</label>
          <input
            v-model="form.referenceNumber"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            v-model="form.notes"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-2">
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-4 py-2 text-sm"
          @click="open = false"
        >
          Batal
        </button>
        <button
          type="button"
          class="rounded-lg bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
          :disabled="loading"
          @click="submit"
        >
          {{ loading ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </div>
    </div>
  </div>
</template>