import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Badge, Button, Modal, ModalFooter, FormGroup, Input, Select, Textarea } from '@/shared/ui'
import type { Listing } from '@/entities/listing'
import type { Pet } from '@/entities/pet'
import { formatDate, listingDays } from '@/entities/listing/model'
import { createListing, getMyListings, closeListing } from '@/entities/listing/api'
import { getMyPets } from '@/entities/pet/api'
import { acceptApplication, getApplicationsForListing } from '@/entities/application/api'
import type { ApiApplication } from '@/shared/api/types'
import { ApiError } from '@/shared/api/client'
import { FieldError } from '@/shared/ui/FieldError'

export default function MyListings() {
  const [listings, setListings] = useState<Listing[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [open, setOpen] = useState(false)
  const [petId, setPetId] = useState(pets[0]?.id ?? '')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [selectedListing, setSelectedListing] = useState<string | null>(null)
  const [applications, setApplications] = useState<ApiApplication[]>([])

  async function loadData() {
    setLoading(true); setLoadError('')
    try { const [myListings, myPets] = await Promise.all([getMyListings(), getMyPets()]); setListings(myListings); setPets(myPets) }
    catch (failure) { setLoadError(failure instanceof ApiError ? failure.message : 'Не удалось загрузить данные') }
    finally { setLoading(false) }
  }
  useEffect(() => { void loadData() }, [])

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const pet = pets.find(item => item.id === petId)
    if (!pet) { setError('Сначала добавьте питомца в разделе «Питомцы»'); return }
    if (!start || !end || new Date(start) >= new Date(end)) { setError('Укажите корректный период: дата окончания должна быть позже начала'); return }
    if (!Number.isInteger(Number(price)) || Number(price) < 1) { setError('Цена должна быть целым числом больше нуля'); return }
    setSaving(true); setError('')
    try { const value = await createListing({ petId, dateStart: start, dateEnd: end, price: Number(price), description: description.trim() }); setListings(current => [value, ...current]); setOpen(false); setStart(''); setEnd(''); setPrice(''); setDescription('') }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось создать объявление') }
    finally { setSaving(false) }
  }

  async function onCloseListing(id: string) {
    try { const updated = await closeListing(id); setListings(current => current.map(item => item.id === id ? updated : item)) }
    catch (failure) { setLoadError(failure instanceof ApiError ? failure.message : 'Не удалось закрыть объявление') }
  }

  async function reviewApplications(id: string) {
    setSelectedListing(id); setError('')
    try { setApplications(await getApplicationsForListing(id)) }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось загрузить отклики') }
  }

  async function approveApplication(id: string) {
    try { await acceptApplication(id); await loadData(); if (selectedListing) await reviewApplications(selectedListing) }
    catch (failure) { setError(failure instanceof ApiError ? failure.message : 'Не удалось принять отклик') }
  }

  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="flex items-start justify-between mb-7">
        <div><h1 className="text-[26px] font-semibold tracking-tight">Мои объявления</h1><p className="text-[14px] text-[#a1a1a6] mt-1">Объявления о поиске ситтера сохраняются в этом браузере</p></div>
        <Button variant="primary" onClick={() => { setPetId(pets[0]?.id ?? ''); setOpen(true) }}>+ Создать</Button>
      </div>
      {loadError && <p role="alert" className="text-sm text-[#ff6961] mb-4">{loadError} <button className="underline bg-transparent border-0 text-inherit cursor-pointer" onClick={() => void loadData()}>Повторить</button></p>}
      {loading ? <p role="status" className="text-sm text-[#a1a1a6] py-12 text-center">Загружаем объявления…</p> : listings.length === 0 ? <div className="text-center py-16 text-[#a1a1a6]"><div className="text-5xl mb-4">📋</div><p className="text-[#f5f5f7] mb-4">Объявлений пока нет</p><Button variant="primary" onClick={() => setOpen(true)}>Создать объявление</Button></div> :
        <div className="flex flex-col gap-3">{listings.map(listing => {
          const days = listingDays(listing)
          return <article key={listing.id} className="bg-[#141414] border border-white/[0.08] rounded-[18px] p-5 transition-all duration-200 hover:border-white/[0.16]">
            <div className="flex justify-between items-start mb-3"><div><h2 className="text-[15px] font-medium">Уход за {listing.pet.name}</h2><p className="text-[13px] text-[#a1a1a6] mt-1">{formatDate(listing.date_start)} — {formatDate(listing.date_end)} · {listing.price_per_day} ₽/день · Итого {listing.price_per_day * days} ₽</p></div><Badge variant={listing.status === 'open' ? 'green' : 'gray'}>{listing.status === 'open' ? 'Открыто' : 'Закрыто'}</Badge></div>
            {listing.description && <p className="text-sm text-[#a1a1a6]">{listing.description}</p>}
            {listing.status === 'open' && <Button size="sm" className="mt-3" onClick={() => void reviewApplications(listing.id)}>Отклики</Button>}
            {listing.status === 'open' && <div className="mt-4"><Button size="sm" variant="danger" onClick={() => void onCloseListing(listing.id)}>Закрыть объявление</Button></div>}
          </article>
        })}</div>}
      <Modal open={open} onClose={() => { setOpen(false); setError('') }} title="Создать объявление">
        <form onSubmit={publish} noValidate>
          <FormGroup label="Питомец"><Select value={petId} onChange={event => setPetId(event.target.value)}><option value="">Выберите питомца</option>{pets.map(pet => <option key={pet.id} value={pet.id}>{pet.name}</option>)}</Select></FormGroup>
          <FormGroup label="Дата начала"><Input type="date" value={start} onChange={event => setStart(event.target.value)} /></FormGroup>
          <FormGroup label="Дата окончания"><Input type="date" value={end} onChange={event => setEnd(event.target.value)} /></FormGroup>
          <FormGroup label="Цена за день (₽)"><Input type="number" min="1" step="1" placeholder="500" value={price} onChange={event => setPrice(event.target.value)} /></FormGroup>
          <FormGroup label="Описание"><Textarea rows={3} placeholder="Пожелания к ситтеру..." value={description} onChange={event => setDescription(event.target.value)} /></FormGroup>
          {error && <FieldError>{error}</FieldError>}
          <ModalFooter><Button type="button" onClick={() => setOpen(false)}>Отмена</Button><Button type="submit" variant="primary" disabled={saving}>{saving ? 'Публикуем…' : 'Опубликовать'}</Button></ModalFooter>
        </form>
      </Modal>
      <Modal open={!!selectedListing} onClose={() => setSelectedListing(null)} title="Отклики на объявление">
        {applications.length === 0 ? <p className="text-sm text-[#a1a1a6]">Откликов пока нет.</p> : applications.map(application => <div key={application.id} className="border-b border-white/[0.08] py-3"><p className="font-medium">{application.sitter.username}</p>{application.message && <p className="text-sm text-[#a1a1a6] mt-1">{application.message}</p>}{application.status === 'pending' && <Button size="sm" variant="primary" className="mt-2" onClick={() => void approveApplication(application.id)}>Принять</Button>}</div>)}
      </Modal>
    </div>
  )
}
