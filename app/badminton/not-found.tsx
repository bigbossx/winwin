import Link from 'next/link'
import { PageHeader, quietButton, wrap } from '@/components/badminton/ui'

export default function NotFound() {
  return (
    <>
      <PageHeader title="没找到" sub="可能已经删掉了" />
      <div className={`${wrap} pt-6`}><Link href="/badminton" className={quietButton}>回战报</Link></div>
    </>
  )
}
