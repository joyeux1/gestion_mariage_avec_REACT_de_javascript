import { Outlet } from 'react-router-dom'

import NavBar from './NavBar'
import Sidebar from './Sidebar'

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-100 pt-16">
      <NavBar />
      <div className="flex">
        <Sidebar />
        <main className="min-h-[calc(100vh-4rem)] flex-1 p-4 md:p-6 lg:ml-64">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
