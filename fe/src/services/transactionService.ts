import api from './api'

export type ReceivablePlanType = 'installment' | 'daily' | 'weekly' | 'monthly'

export interface TransactionClient {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface TransactionPayment {
  id: string
  transactionId: string
  receivableCardId: string | null
  clientId: string
  paymentDate: string
  amount: string
  paymentMethod: string
  referenceNumber: string
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface ReceivablePlan {
  id?: string
  transactionId?: string
  planType: ReceivablePlanType
  tenorCount: number
  intervalValue?: number
  installmentAmount?: string | number
  startDate: string
  firstDueDate: string
  dayOfWeek?: number | null
  dayOfMonth?: number | null
  generatedUntilDate?: string | null
  status?: string
  notes: string
  createdAt?: string
  updatedAt?: string
}

export interface Transaction {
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
  client: TransactionClient
  payments: TransactionPayment[]
  receivablePlan?: ReceivablePlan | null
}

export interface ReceivablePlanPayload {
  planType: ReceivablePlanType
  tenorCount: number
  startDate: string
  firstDueDate: string
  notes: string
  dayOfWeek?: number | null
  dayOfMonth?: number | null
}

export interface TransactionPayload {
  clientId: string
  invoiceNumber: string
  transactionDate: string
  transactionAmount: number
  paidAmount: number
  notes: string
  paymentDate: string
  paymentMethod: string
  referenceNumber: string
  paymentNotes: string
  receivablePlan?: ReceivablePlanPayload
}

interface ApiResponse<T> {
  message: string
  data: T
}

export const getTransactions = async () => {
  const res = await api.get<ApiResponse<Transaction[]>>('/transactions')
  return res.data.data
}

export const getTransactionById = async (id: string) => {
  const res = await api.get<ApiResponse<Transaction>>(`/transactions/${id}`)
  return res.data.data
}

export const createTransaction = async (payload: TransactionPayload) => {
  const res = await api.post<ApiResponse<Transaction>>('/transactions', payload)
  return res.data.data
}

export const updateTransaction = async (
  id: string,
  payload: TransactionPayload
) => {
  const res = await api.put<ApiResponse<Transaction>>(`/transactions/${id}`, payload)
  return res.data.data
}

export const deleteTransaction = async (id: string) => {
  await api.delete(`/transactions/${id}`)
}