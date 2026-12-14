import { Outlet } from 'react-router-dom'
import Navbar from '@/widgets/site-layout/ui/Navbar'

export default function SiteLayout() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main className="page-enter pt-[68px]">
        <Outlet />
      </main>
    </div>
  )
}
