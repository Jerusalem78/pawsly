import { api } from '@/shared/api/client'
import type { ApiTransaction, ApiWallet } from '@/shared/api/types'

export function getWallet() {
  return api<ApiWallet>('/wallet/')
}

export function deposit(amount: number) {
  return api<ApiWallet>('/wallet/deposit', { method: 'POST', body: JSON.stringify({ amount }) })
}

export function getTransactions() {
  return api<ApiTransaction[]>('/wallet/transactions')
}
