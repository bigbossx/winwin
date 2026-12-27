import Link from 'next/link'
import { PageHeader, quietButton } from '@/components/badminton/ui'

export default function NotFound() {
  return (
    <>
      <PageHeader title="没找到" sub="可能已经删掉了" />
      <div className="p-5"><Link href="/badminton" className={quietButton}>回首页</Link></div>
    </>
  )
}
