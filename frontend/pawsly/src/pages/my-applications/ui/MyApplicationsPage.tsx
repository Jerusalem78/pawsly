import { useEffect, useState } from 'react'
import { Badge } from '@/shared/ui'
import { getMyApplications } from '@/entities/application/api'
import { ApiError } from '@/shared/api/client'

const STATUS: Record<string, { label: string; variant: 'yellow' | 'green' | 'red' }> = {
  pending: { label: 'Ожидает', variant: 'yellow' },
  accepted: { label: 'Принята', variant: 'green' },
  rejected: { label: 'Отклонена', variant: 'red' },
}

export default function MyApplications() {
  const [applications, setApplications] = useState<Awaited<ReturnType<typeof getMyApplications>>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { void getMyApplications().then(setApplications).catch(failure => setError(failure instanceof ApiError ? failure.message : 'Не удалось загрузить заявки')).finally(() => setLoading(false)) }, [])
  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="mb-7">
        <h1 className="text-[26px] font-semibold tracking-tight">Мои заявки</h1>
        <p className="text-[14px] text-[#a1a1a6] mt-1">Заявки на роль ситтера</p>
      </div>

      {error && <p role="alert" className="text-sm text-[#ff6961] mb-4">{error}</p>}
      {loading && <p role="status" className="text-sm text-[#a1a1a6] py-8">Загружаем заявки…</p>}

      {!loading && <div className="bg-[#141414] border border-white/[0.08] rounded-[18px] overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Питомец', 'Даты', 'Цена/день', 'Статус', ''].map(h => (
                <th key={h} className="text-left text-[12px] font-medium text-[#636366] px-4 py-2.5 border-b border-white/[0.08] uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {applications.map(a => {
              const s = STATUS[a.status]
              return (
                <tr key={a.id} className="hover:[&>td]:bg-[#1c1c1e]">
                  <td className="px-4 py-3.5 text-[14px] border-b border-white/[0.08]">{a.listing.pet.name} · {a.listing.pet.spicies ?? 'Питомец'}</td>
                  <td className="px-4 py-3.5 text-[14px] border-b border-white/[0.08] text-[#a1a1a6]">{new Date(a.listing.date_start).toLocaleDateString('ru-RU')} – {new Date(a.listing.date_end).toLocaleDateString('ru-RU')}</td>
                  <td className="px-4 py-3.5 text-[14px] border-b border-white/[0.08]">{a.listing.price_per_day} ₽</td>
                  <td className="px-4 py-3.5 border-b border-white/[0.08]">
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </td>
                  <td className="px-4 py-3.5 border-b border-white/[0.08]">
                    <span className="text-[13px] text-[#636366]">{a.sitter.username}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>}
    </div>
  )
}
