<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type {
  Transaction,
  TransactionPayload,
  ReceivablePlanType,
} from '@/services/transactionService'
import type { Client } from '@/services/clientService'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  transaction: Transaction | null
  clients: Client[]
  loading?: boolean
}>()

const emit = defineEmits<{
  save: [payload: TransactionPayload]
}>()

const form = reactive({
  clientId: '',
  invoiceNumber: '',
  transactionDate: '',
  transactionAmount: 0,
  paidAmount: 0,
  notes: '',

  paymentDate: '',
  paymentMethod: '',
  referenceNumber: '',
  paymentNotes: '',

  planType: 'monthly' as ReceivablePlanType,
  tenorCount: 1,
  startDate: '',
  firstDueDate: '',
  dayOfWeek: null as number | null,
  dayOfMonth: null as number | null,
  receivablePlanNotes: '',
})

const resetForm = () => {
  form.clientId = ''
  form.invoiceNumber = ''
  form.transactionDate = ''
  form.transactionAmount = 0
  form.paidAmount = 0
  form.notes = ''

  form.paymentDate = ''
  form.paymentMethod = ''
  form.referenceNumber = ''
  form.paymentNotes = ''

  form.planType = 'monthly'
  form.tenorCount = 1
  form.startDate = ''
  form.firstDueDate = ''
  form.dayOfWeek = null
  form.dayOfMonth = null
  form.receivablePlanNotes = ''
}

const toDateInput = (value?: string | null) => {
  if (!value) return ''
  return value.slice(0, 10)
}

watch(
  () => props.transaction,
  (value) => {
    if (!value) {
      resetForm()
      return
    }

    const firstPayment = value.payments?.[0]

    form.clientId = value.clientId
    form.invoiceNumber = value.invoiceNumber
    form.transactionDate = toDateInput(value.transactionDate)
    form.transactionAmount = Number(value.transactionAmount)
    form.paidAmount = Number(value.paidAmount)
    form.notes = value.notes ?? ''

    form.paymentDate = toDateInput(firstPayment?.paymentDate)
    form.paymentMethod = firstPayment?.paymentMethod ?? ''
    form.referenceNumber = firstPayment?.referenceNumber ?? ''
    form.paymentNotes = firstPayment?.notes ?? ''

    form.planType = value.receivablePlan?.planType ?? 'monthly'
    form.tenorCount = value.receivablePlan?.tenorCount ?? 1
    form.startDate = toDateInput(value.receivablePlan?.startDate ?? value.transactionDate)
    form.firstDueDate = toDateInput(value.receivablePlan?.firstDueDate)
    form.dayOfWeek = value.receivablePlan?.dayOfWeek ?? null
    form.dayOfMonth = value.receivablePlan?.dayOfMonth ?? null
    form.receivablePlanNotes = value.receivablePlan?.notes ?? ''
  },
  { immediate: true }
)

watch(open, (value) => {
  if (value && !props.transaction) resetForm()
})

watch(
  () => form.planType,
  (value) => {
    if (value === 'monthly') {
      form.dayOfMonth ??= 1
      form.dayOfWeek = null
    } else if (value === 'weekly') {
      form.dayOfWeek ??= 1
      form.dayOfMonth = null
    } else {
      form.dayOfWeek = null
      form.dayOfMonth = null
    }
  },
  { immediate: true }
)

const title = computed(() =>
  props.transaction ? 'Update Transaction' : 'Tambah Transaction'
)

const isPartial = computed(
  () => Number(form.paidAmount) < Number(form.transactionAmount)
)

const submit = () => {
  if (!form.clientId) return alert('Client wajib dipilih')
  if (!form.invoiceNumber.trim()) return alert('Invoice number wajib diisi')
  if (!form.transactionDate) return alert('Transaction date wajib diisi')
  if (!form.transactionAmount) return alert('Transaction amount wajib diisi')
  if (form.paidAmount < 0) return alert('Paid amount tidak valid')
  if (form.paidAmount > form.transactionAmount) {
    return alert('Paid amount tidak boleh lebih besar dari transaction amount')
  }

  if (!form.paymentDate) return alert('Payment date wajib diisi')
  if (!form.paymentMethod.trim()) return alert('Payment method wajib diisi')
  if (!form.referenceNumber.trim()) return alert('Reference number wajib diisi')
  if (!form.paymentNotes.trim()) return alert('Payment notes wajib diisi')

  const payload: TransactionPayload = {
    clientId: form.clientId,
    invoiceNumber: form.invoiceNumber.trim(),
    transactionDate: form.transactionDate,
    transactionAmount: Number(form.transactionAmount),
    paidAmount: Number(form.paidAmount),
    notes: form.notes.trim(),
    paymentDate: form.paymentDate,
    paymentMethod: form.paymentMethod.trim(),
    referenceNumber: form.referenceNumber.trim(),
    paymentNotes: form.paymentNotes.trim(),
  }

  if (isPartial.value) {
    if (!form.startDate) return alert('Start date wajib diisi')
    if (!form.firstDueDate) return alert('First due date wajib diisi')
    if (!form.tenorCount) return alert('Tenor wajib diisi')

    if (form.planType === 'monthly' && !form.dayOfMonth) {
      return alert('Day of month wajib diisi untuk plan monthly')
    }

    if (form.planType === 'weekly' && !form.dayOfWeek) {
      return alert('Day of week wajib diisi untuk plan weekly')
    }

    payload.receivablePlan = {
      planType: form.planType,
      tenorCount: Number(form.tenorCount),
      startDate: form.startDate,
      firstDueDate: form.firstDueDate,
      notes: form.receivablePlanNotes.trim(),
      ...(form.planType === 'weekly' ? { dayOfWeek: form.dayOfWeek } : {}),
      ...(form.planType === 'monthly' ? { dayOfMonth: form.dayOfMonth } : {}),
    }
  }

  emit('save', payload)
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
  >
    <div class="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
      <h2 class="mb-4 text-xl font-semibold">{{ title }}</h2>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label class="mb-1 block text-sm font-medium">Client</label>
          <select
            v-model="form.clientId"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="">Pilih client</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">
              {{ client.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Invoice Number</label>
          <input
            v-model="form.invoiceNumber"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Transaction Date</label>
          <input
            v-model="form.transactionDate"
            type="date"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Transaction Amount</label>
          <input
            v-model.number="form.transactionAmount"
            type="number"
            step="0.01"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium">Paid Amount</label>
          <input
            v-model.number="form.paidAmount"
            type="number"
            step="0.01"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div class="md:col-span-2">
          <label class="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            v-model="form.notes"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>
      </div>

      <div class="mt-6 rounded-xl border border-gray-200 p-4">
        <h3 class="mb-4 text-lg font-semibold">Pembayaran</h3>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="cash / transfer"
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
            <label class="mb-1 block text-sm font-medium">Payment Notes</label>
            <input
              v-model="form.paymentNotes"
              type="text"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
        </div>
      </div>

      <div
        v-if="isPartial"
        class="mt-6 rounded-xl border border-gray-200 p-4"
      >
        <h3 class="mb-4 text-lg font-semibold">Receivable Plan</h3>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium">Plan Type</label>
            <select
              v-model="form.planType"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="installment">installment</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">Tenor Count</label>
            <input
              v-model.number="form.tenorCount"
              type="number"
              min="1"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">Start Date</label>
            <input
              v-model="form.startDate"
              type="date"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">First Due Date</label>
            <input
              v-model="form.firstDueDate"
              type="date"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div v-if="form.planType === 'weekly'">
            <label class="mb-1 block text-sm font-medium">Day Of Week</label>
            <select
              v-model.number="form.dayOfWeek"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option :value="1">1</option>
              <option :value="2">2</option>
              <option :value="3">3</option>
              <option :value="4">4</option>
              <option :value="5">5</option>
              <option :value="6">6</option>
              <option :value="7">7</option>
            </select>
          </div>

          <div v-if="form.planType === 'monthly'">
            <label class="mb-1 block text-sm font-medium">Day Of Month</label>
            <input
              v-model.number="form.dayOfMonth"
              type="number"
              min="1"
              max="31"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          <div class="md:col-span-2">
            <label class="mb-1 block text-sm font-medium">Plan Notes</label>
            <textarea
              v-model="form.receivablePlanNotes"
              rows="3"
              class="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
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