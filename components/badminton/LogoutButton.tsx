'use client'

import { api } from '@/lib/client'

export default function LogoutButton({ className }: { className: string }) {
  async function logout() {
    await api('DELETE', '/api/auth').catch(() => {})
    window.location.assign('/login')
  }
  return <button type="button" onClick={logout} className={`min-h-11 text-sm font-bold text-haze hover:text-white ${className}`}>退出登录</button>
}
