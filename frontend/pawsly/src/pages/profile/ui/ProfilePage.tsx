import { useEffect, useState } from 'react'
import { Button, FormGroup, Input } from '@/shared/ui'
import { api } from '@/shared/api/client'
import type { ApiUser } from '@/shared/api/types'
import { getMyListings } from '@/entities/listing/api'
import { getMyBookings } from '@/entities/booking/api'

export default function Profile() {
  const [session, setSession] = useState<ApiUser | null>(null)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [listingCount, setListingCount] = useState<number | null>(null)
  const [bookingCount, setBookingCount] = useState<number | null>(null)
  useEffect(() => { void Promise.all([api<ApiUser>('/users/me'), getMyListings(), getMyBookings()]).then(([user, listings, bookings]) => { setSession(user); setUsername(user.username); setEmail(user.email); setListingCount(listings.length); setBookingCount(bookings.length) }).catch(failure => setError(failure.message)).finally(() => setLoading(false)) }, [])

  async function save() {
    if (username.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
    try { const user = await api<ApiUser>('/users/me', { method: 'PATCH', body: JSON.stringify({ username: username.trim(), email }) }); setSession(user); localStorage.setItem('pawsly-session', JSON.stringify(user)); setSaved(true); setTimeout(() => setSaved(false), 2000); setError('') }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Не удалось сохранить профиль') }
  }

  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="flex gap-5 items-center mb-8">
        <div className="w-[72px] h-[72px] rounded-full bg-[#1c1c1e] flex items-center justify-center text-[32px] flex-shrink-0">
          😊
        </div>
        <div>
          <div className="text-[22px] font-semibold">{username}</div>
          <div className="text-[14px] text-[#a1a1a6] mt-1">{session?.role === 'sitter' ? 'Ситтер' : 'Владелец животных'}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 max-[600px]:grid-cols-1">
        {[
          { label: 'Объявлений создано', value: listingCount?.toString() ?? '—' },
          { label: 'Бронирований', value: bookingCount?.toString() ?? '—' },
        ].map(s => (
          <div key={s.label} className="bg-[#141414] border border-white/[0.08] rounded-[18px] p-5">
            <div className="text-[13px] text-[#a1a1a6] mb-2">{s.label}</div>
            <div className="text-[28px] font-semibold tracking-tight">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-[#141414] border border-white/[0.08] rounded-[18px] p-5">
        <div className="text-[13px] font-medium text-[#636366] uppercase tracking-wider mb-4">
          Личные данные
        </div>
        <FormGroup label="Имя пользователя">
          <Input value={username} minLength={3} onChange={e => setUsername(e.target.value)} aria-invalid={username.trim().length < 3} />
        </FormGroup>
        <FormGroup label="Email">
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)} />
        </FormGroup>
        {(username.trim().length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) && <p role="alert" className="text-sm text-[#ff6961] mb-3">Проверьте имя (не менее 3 символов) и email.</p>}
        {loading && <p role="status" className="text-sm text-[#a1a1a6]">Загружаем профиль…</p>}
        {error && <p role="alert" className="text-sm text-[#ff6961] mb-3">{error}</p>}
        <Button variant="primary" disabled={loading || !session} onClick={() => void save()}>
          {saved ? '✓ Сохранено' : 'Сохранить'}
        </Button>
      </div>
    </div>
  )
}
