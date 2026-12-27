'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { api } from '@/lib/client'

function LoginForm() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await api('POST', '/api/auth', { password })
      const next = searchParams.get('next') || '/'
      router.push(next)
      router.refresh()
    } catch {
      setError(true)
      setPassword('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-white text-black flex items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-3 font-sans">
        <label htmlFor="password" className="text-lg font-bold">输入口令</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError(false) }}
          autoFocus
          aria-invalid={error}
          className={`w-full h-12 px-4 border-2 ${error ? 'border-red-700' : 'border-black'} text-base outline-none focus:ring-2 focus:ring-black`}
        />
        {error && <p role="alert" className="text-sm font-bold text-red-700">口令不对，再试一次</p>}
        <button type="submit" disabled={loading} className="h-12 bg-black text-white text-base font-bold disabled:opacity-40">
          {loading ? '进入中…' : '进入'}
        </button>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
