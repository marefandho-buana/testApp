import api from './api'

export interface ReceivableCardClient {
  id: string
  name: string
}

export interface ReceivableCard {
  id: string
  transactionId: string
  receivablePlanId: string
  clientId: string
  periodNo: number
  billingDate: string
  dueDate: string
  principalAmount: string
  paidAmount: string
  remainingAmount: string
  status: string
  generatedAt: string
  notes: string | null
  createdAt: string
  updatedAt: string
  client: ReceivableCardClient
}

export interface ReceivableCardPaymentPayload {
  paymentDate: string
  paymentMethod: string
  referenceNumber: string
  notes: string
}

interface ApiResponse<T> {
  message: string
  data: T
}

export const getReceivableCards = async () => {
  const res = await api.get<ApiResponse<ReceivableCard[]>>('/receivable_card')
  return res.data.data
}

export const payReceivableCard = async (
  id: string,
  payload: ReceivableCardPaymentPayload
) => {
  const res = await api.post<ApiResponse<ReceivableCard>>(
    `/receivable_card/${id}/payment`,
    payload
  )
  return res.data.data
}