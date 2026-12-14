import { useEffect, useState } from 'react'
import { Button, Modal, ModalFooter, FormGroup, Input } from '@/shared/ui'
import { deposit, getTransactions, getWallet } from '@/entities/wallet/api'
import type { ApiTransaction, ApiWallet } from '@/shared/api/types'
import { ApiError } from '@/shared/api/client'

export default function Wallet() {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [wallet, setWallet] = useState<ApiWallet | null>(null)
  const [transactions, setTransactions] = useState<ApiTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { void Promise.all([getWallet(), getTransactions()]).then(([currentWallet, history]) => { setWallet(currentWallet); setTransactions(history) }).catch(failure => setError(failure instanceof ApiError ? failure.message : 'Не удалось загрузить кошелёк')).finally(() => setLoading(false)) }, [])

  async function submitDeposit() {
    const value = Number(amount)
    if (!Number.isInteger(value) || value < 1) { setError('Введите положительную целую сумму'); return }
    setSaving(true); setError('')
    try { setWallet(await deposit(value)); setTransactions(await getTransactions()); setAmount(''); setOpen(false) }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось пополнить кошелёк') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="mb-7">
        <h1 className="text-[26px] font-semibold tracking-tight">Кошелёк</h1>
      </div>
      {error && <p role="alert" className="text-sm text-[#ff6961] mb-4">{error}</p>}
      {loading && <p role="status" className="text-sm text-[#a1a1a6] py-8">Загружаем кошелёк…</p>}

      <div className="rounded-[18px] border border-[rgba(94,155,255,0.2)] p-8 mb-6 text-center"
        style={{ background: 'linear-gradient(135deg, #1a2744 0%, #1c1c2e 100%)' }}>
        <div className="text-[13px] text-[#a1a1a6] mb-2">Доступный баланс</div>
        <div className="text-[42px] font-light tracking-[-2px]">{wallet?.balance.toLocaleString('ru-RU') ?? '—'} ₽</div>
        <div className="text-[13px] text-[#636366] mt-2">{wallet?.escrow_balance.toLocaleString('ru-RU') ?? '—'} ₽ в эскроу</div>
        <div className="mt-5">
          <Button variant="primary" onClick={() => setOpen(true)}>Пополнить</Button>
        </div>
      </div>

      <div className="text-[13px] font-medium text-[#636366] uppercase tracking-wider mb-3">
        История транзакций
      </div>

      <div className="bg-[#141414] border border-white/[0.08] rounded-[18px] overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Тип', 'Сумма', 'Дата'].map(h => (
                <th key={h} className="text-left text-[12px] font-medium text-[#636366] px-4 py-2.5 border-b border-white/[0.08] uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id} className="hover:[&>td]:bg-[#1c1c1e]">
                <td className="px-4 py-3.5 text-[14px] border-b border-white/[0.08]">{{ deposit: 'Пополнение', escrow_hold: 'Заморожено в эскроу', escrow_release: 'Возврат из эскроу', payout: 'Выплата ситтеру', refund: 'Возврат', split_payout: 'Выплата по спору', split_refund: 'Возврат по спору' }[t.type] ?? t.type}</td>
                <td className="px-4 py-3.5 text-[14px] font-medium border-b border-white/[0.08]"
                  style={{ color: t.type === 'deposit' || t.type === 'refund' || t.type === 'escrow_release' ? '#30d158' : '#ffd60a' }}>
                  {t.amount.toLocaleString('ru-RU')} ₽
                </td>
                <td className="px-4 py-3.5 text-[14px] text-[#a1a1a6] border-b border-white/[0.08]">{new Date(t.created_at).toLocaleDateString('ru-RU')}</td>
              </tr>
            ))}
            {transactions.length === 0 && <tr><td className="px-4 py-6 text-sm text-[#a1a1a6]" colSpan={3}>Транзакций пока нет.</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Пополнить кошелёк">
        <FormGroup label="Сумма (₽)">
          <Input type="number" placeholder="1000" value={amount} onChange={e => setAmount(e.target.value)} />
        </FormGroup>
        <ModalFooter>
          <Button onClick={() => setOpen(false)}>Отмена</Button>
          <Button variant="primary" disabled={saving} onClick={() => void submitDeposit()}>{saving ? 'Пополняем…' : 'Пополнить'}</Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}
