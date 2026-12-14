import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, FormGroup, Input } from '@/shared/ui'
import { ApiError, api, saveTokens } from '@/shared/api/client'
import type { ApiUser } from '@/shared/api/types'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true); setError('')
    void api<{ access_token: string; refresh_token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      .then(saveTokens)
      .then(() => api<ApiUser>('/users/me'))
      .then(user => { localStorage.setItem('pawsly-session', JSON.stringify(user)); navigate('/') })
      .catch(failure => setError(failure instanceof ApiError ? failure.message : 'Не удалось войти'))
      .finally(() => setLoading(false))
  }

  return (
    <div className="max-w-[960px] mx-auto px-6 py-8">
      <div className="max-w-[400px] mx-auto mt-12 bg-[#141414] border border-white/[0.08] rounded-[18px] p-8">
        <h1 className="text-[24px] font-semibold mb-1">Вход</h1><p className="text-sm text-[#a1a1a6] mb-6">Войдите в свой аккаунт Pawsly</p>
        <form onSubmit={submit} noValidate>
          <FormGroup label="Email"><Input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!!error} /></FormGroup>
          <FormGroup label="Пароль"><Input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></FormGroup>
          {error && <p role="alert" className="text-sm text-[#ff6961] mb-3">{error}</p>}
          <Button type="submit" variant="primary" disabled={loading} className="w-full justify-center">{loading ? 'Входим…' : 'Войти'}</Button>
        </form>
        <p className="text-center text-sm text-[#a1a1a6] mt-5">Нет аккаунта? <Link className="text-[#5e9bff]" to="/register">Зарегистрироваться</Link></p>
      </div>
    </div>
  )
}
