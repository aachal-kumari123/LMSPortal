import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, BookOpen, GraduationCap, LogOut, Menu, Users } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const isInstructor = user?.role === 'instructor'
  const links = isInstructor
    ? [{ to: '/instructor', label: 'Dashboard', icon: BarChart3 }, { to: '/instructor/courses', label: 'My Courses', icon: BookOpen }, { to: '/instructor/students', label: 'Students', icon: Users }]
    : [{ to: '/student', label: 'Dashboard', icon: BarChart3 }, { to: '/student/courses', label: 'Browse Courses', icon: BookOpen }]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-slate-950 px-4 py-6 text-white transition lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500"><GraduationCap size={22} /></div>
          <div><p className="font-bold">Lumina LMS</p><p className="text-xs text-slate-400">{isInstructor ? 'Instructor workspace' : 'Student workspace'}</p></div>
        </div>
        <nav className="mt-8 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/instructor' || to === '/student'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="absolute bottom-6 left-4 right-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800"><LogOut size={18} />Sign out</button>
      </aside>
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-20 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></button>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right"><p className="text-sm font-semibold">{user?.name}</p><p className="text-xs capitalize text-slate-500">{user?.role}</p></div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-700">{user?.name?.charAt(0)}</div>
          </div>
        </header>
        <main><Outlet /></main>
      </div>
    </div>
  )
}
