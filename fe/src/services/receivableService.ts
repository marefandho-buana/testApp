import api from './api'

export interface ReceivableClient {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface ReceivableTransaction {
  id: string
  clientId: string
  invoiceNumber: string
  transactionDate: string
  transactionAmount: string
  paidAmount: string
  remainingAmount: string
  status: string
  hasReceivablePlan: boolean
  notes: string | null
  createdAt: string
  updatedAt: string
  client: ReceivableClient
}

export interface ReceivablePlan {
  id: string
  transactionId: string
  planType: 'installment' | 'daily' | 'weekly' | 'monthly'
  tenorCount: number
  intervalValue: number
  installmentAmount: string
  startDate: string
  firstDueDate: string
  dayOfWeek: number | null
  dayOfMonth: number | null
  generatedUntilDate: string | null
  status: string
  notes: string | null
  createdAt: string
  updatedAt: string
  transaction: ReceivableTransaction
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
}

interface ApiResponse<T> {
  message: string
  data: T
}

export const getReceivables = async () => {
  const res = await api.get<ApiResponse<ReceivablePlan[]>>('/receivables')
  return res.data.data
}

export const generateReceivableCards = async (id: string) => {
  const res = await api.post<ApiResponse<ReceivableCard[]>>(`/receivables/${id}`)
  return res.data.data
}