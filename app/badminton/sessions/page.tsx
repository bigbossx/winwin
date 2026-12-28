import { redirect } from 'next/navigation'

// The list of days is the home page now; this keeps old links working.
export default function BadmintonSessionsPage() {
  redirect('/badminton')
}
