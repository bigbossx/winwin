import type { Metadata } from 'next'

export const metadata: Metadata = { title: '羽毛球' }

export default function BadmintonLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&family=ZCOOL+QingKe+HuangYou&display=swap" rel="stylesheet" />
      {/* Cancels the root layout's page padding so the poster can reach the edges. */}
      <div className="badminton -mx-6 -my-8 pb-12">{children}</div>
    </>
  )
}
