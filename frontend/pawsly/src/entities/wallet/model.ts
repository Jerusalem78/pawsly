export interface Wallet {
  id: string
  balance: number
  escrow_balance: number
}

export type TransactionType = 'deposit' | 'escrow_hold' | 'escrow_release' | 'payout' | 'refund' | 'split_payout' | 'split_refund'

export interface Transaction {
  id: string
  amount: number
  type: TransactionType
  ref_id?: string
  created_at: string
}
