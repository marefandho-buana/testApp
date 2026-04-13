import api from './api'

export interface Client {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface ClientPayload {
  name: string,
}

interface ApiResponse<T> {
  message: string
  data: T
}

export const getClients = async (): Promise<Client[]> => {
  const res = await api.get<ApiResponse<Client[]>>('/clients')
  return res.data.data
}

export const createClient = async (payload: ClientPayload) => {
  const response = await api.post<Client>('/clients', payload)
  return response.data
}

export const updateClient = async (id: string, payload: ClientPayload) => {
  const response = await api.put<Client>(`/clients/${id}`, payload)
  return response.data
}

export const deleteClient = async (id: string) => {
  await api.delete(`/clients/${id}`)
}