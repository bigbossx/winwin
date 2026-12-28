'use client'

import { api } from '@/lib/client'

export default function LogoutButton() {
  async function logout() {
    await api('DELETE', '/api/auth').catch(() => {})
    window.location.assign('/login')
  }
  return <button type="button" onClick={logout} className="min-h-11 px-4 text-sm text-soft hover:underline underline-offset-4">退出登录</button>
}
