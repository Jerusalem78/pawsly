import { useEffect, useState } from 'react'
import { Badge, Button, FormGroup, Input, Modal, ModalFooter } from '@/shared/ui'
import { getMyBookings, updateBooking } from '@/entities/booking/api'
import { api, ApiError } from '@/shared/api/client'
import type { ApiBooking, ApiDispute } from '@/shared/api/types'

const STATUS: Record<string, { label: string; variant: 'blue' | 'green' | 'gray' | 'yellow' }> = {
  pending_payment: { label: 'Ожидает оплаты', variant: 'yellow' },
  escrowed: { label: 'В процессе', variant: 'blue' },
  sitter_done: { label: 'Ожидает подтверждения', variant: 'yellow' },
  disputed: { label: 'Спор открыт', variant: 'yellow' },
  completed: { label: 'Завершено', variant: 'green' },
  cancelled: { label: 'Отменено', variant: 'gray' },
  resolved_owner: { label: 'Решено в пользу владельца', variant: 'green' },
  resolved_sitter: { label: 'Решено в пользу ситтера', variant: 'green' },
  resolved_split: { label: 'Разделено по спору', variant: 'yellow' },
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<ApiBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [disputeBooking, setDisputeBooking] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => { void getMyBookings().then(setBookings).catch(failure => setError(failure instanceof ApiError ? failure.message : 'Не удалось загрузить бронирования')).finally(() => setLoading(false)) }, [])
  async function act(id: string, action: 'confirm' | 'cancel' | 'sitter-done' | 'pay') {
    setError('')
    try { const updated = await updateBooking(id, action); setBookings(current => current.map(booking => booking.id === id ? updated : booking)) }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось обновить бронирование') }
  }
  async function openDispute() {
    if (!disputeBooking || reason.trim().length < 5) { setError('Опишите причину спора (не менее 5 символов)'); return }
    setSaving(true)
    try { await api<ApiDispute>('/disputes/create', { method: 'POST', body: JSON.stringify({ booking_id: disputeBooking, reason: reason.trim() }) }); setBookings(current => current.map(booking => booking.id === disputeBooking ? { ...booking, status: 'disputed' } : booking)); setDisputeBooking(null); setReason('') }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось открыть спор') }
    finally { setSaving(false) }
  }
  const active = bookings.filter(booking => !['completed', 'cancelled', 'resolved_owner', 'resolved_sitter', 'resolved_split'].includes(booking.status))
  const finished = bookings.filter(booking => !active.includes(booking))
  const session = JSON.parse(localStorage.getItem('pawsly-session') ?? '{}') as { role?: string }
  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="mb-7">
        <h1 className="text-[26px] font-semibold tracking-tight">Бронирования</h1>
        <p className="text-[14px] text-[#a1a1a6] mt-1">Активные и прошлые</p>
      </div>
      {error && <p role="alert" className="text-sm text-[#ff6961] mb-4">{error}</p>}
      {loading && <p role="status" className="text-sm text-[#a1a1a6] py-8">Загружаем бронирования…</p>}

      {!loading && <>
      <div className="text-[13px] font-medium text-[#636366] uppercase tracking-wider mb-3">Активные</div>
      <div className="flex flex-col gap-3 mb-8">
        {active.map(b => {
          const s = STATUS[b.status]
          return (
            <div key={b.id} className="bg-[#141414] border border-white/[0.08] rounded-[18px] p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="text-[15px] font-medium">{b.listing.pet.name} · Ситтер: {b.sitter.username}</div>
                  <div className="text-[13px] text-[#a1a1a6] mt-0.5">{new Date(b.listing.date_start).toLocaleDateString('ru-RU')} – {new Date(b.listing.date_end).toLocaleDateString('ru-RU')} · {(b.total_amount / 100).toLocaleString('ru-RU')} ₽</div>
                </div>
                <Badge variant={s.variant}>{s.label}</Badge>
              </div>
              <div className="flex gap-2">
                {session.role === 'sitter' && b.status === 'escrowed' && <Button variant="primary" size="sm" onClick={() => void act(b.id, 'sitter-done')}>Отметить выполнение</Button>}
                {session.role !== 'sitter' && b.status === 'sitter_done' && <Button variant="primary" size="sm" onClick={() => void act(b.id, 'confirm')}>Подтвердить завершение</Button>}
                {session.role !== 'sitter' && b.status === 'pending_payment' && <Button variant="primary" size="sm" onClick={() => void act(b.id, 'pay')}>Оплатить из кошелька</Button>}
                {b.status === 'sitter_done' && <Button variant="danger" size="sm" onClick={() => setDisputeBooking(b.id)}>Открыть спор</Button>}
                {['pending_payment', 'escrowed'].includes(b.status) && <Button size="sm" onClick={() => void act(b.id, 'cancel')}>Отменить</Button>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="text-[13px] font-medium text-[#636366] uppercase tracking-wider mb-3">Завершённые</div>
      <div className="flex flex-col gap-3">
        {finished.map(b => {
          const s = STATUS[b.status]
          return (
            <div key={b.id} className="bg-[#141414] border border-white/[0.08] rounded-[18px] p-5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-[15px] font-medium">{b.listing.pet.name} · Ситтер: {b.sitter.username}</div>
                  <div className="text-[13px] text-[#a1a1a6] mt-0.5">{new Date(b.listing.date_start).toLocaleDateString('ru-RU')} – {new Date(b.listing.date_end).toLocaleDateString('ru-RU')} · {(b.total_amount / 100).toLocaleString('ru-RU')} ₽</div>
                </div>
                <Badge variant={s.variant}>{s.label}</Badge>
              </div>
            </div>
          )
        })}
      </div>
      {finished.length === 0 && <p className="text-sm text-[#a1a1a6]">Завершённых бронирований нет.</p>}
      </>}
      <Modal open={!!disputeBooking} onClose={() => setDisputeBooking(null)} title="Открыть спор">
        <FormGroup label="Причина"><Input value={reason} onChange={event => setReason(event.target.value)} placeholder="Кратко опишите ситуацию" /></FormGroup>
        <ModalFooter><Button onClick={() => setDisputeBooking(null)}>Отмена</Button><Button variant="danger" disabled={saving} onClick={() => void openDispute()}>{saving ? 'Отправляем…' : 'Отправить спор'}</Button></ModalFooter>
      </Modal>
    </div>
  )
}
