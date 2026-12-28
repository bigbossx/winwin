'use client'

import Icon from './Icon'
import { api } from '@/lib/client'

export default function LogoutButton({ className }: { className: string }) {
  async function logout() {
    await api('DELETE', '/api/auth').catch(() => {})
    window.location.assign('/login')
  }
  return <button type="button" aria-label="退出登录" title="退出登录" onClick={logout} className={`size-11 inline-flex items-center justify-center rounded-full text-haze transition hover:bg-white/15 hover:text-white ${className}`}><Icon name="leave" className="size-6" /></button>
}
