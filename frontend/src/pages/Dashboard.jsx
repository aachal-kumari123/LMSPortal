import { Award, BookOpen, CircleCheck, Clock3, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Dashboard({ role }) {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const instructor = role === 'instructor'
  useEffect(() => {
    api.get('/auth/dashboard').then(({ data }) => setStats(data)).catch(() => setStats(null))
  }, [])
  const cards = instructor
    ? [
        { label: 'Total courses', value: stats?.totalCourses ?? '—', icon: BookOpen, color: 'bg-indigo-50 text-indigo-700' },
        { label: 'Published courses', value: stats?.publishedCourses ?? '—', icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
        { label: 'Enrolled students', value: stats?.enrolledStudents ?? '—', icon: Users, color: 'bg-violet-50 text-violet-700' },
        { label: 'Quizzes', value: stats?.quizzes ?? '—', icon: Award, color: 'bg-amber-50 text-amber-700' }
      ]
    : [
        { label: 'Available courses', value: stats?.availableCourses ?? '—', icon: BookOpen, color: 'bg-indigo-50 text-indigo-700' },
        { label: 'Enrolled courses', value: stats?.enrolledCourses ?? '—', icon: Users, color: 'bg-violet-50 text-violet-700' },
        { label: 'Completed quizzes', value: stats?.completedQuizzes ?? '—', icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
        { label: 'Average score', value: stats?.averageScore == null ? '—' : `${Math.round(stats.averageScore)}%`, icon: Award, color: 'bg-amber-50 text-amber-700' }
      ]

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold text-indigo-600">{instructor ? 'Instructor overview' : 'Student overview'}</p>
          <h1 className="mt-1 text-3xl font-bold">Good to see you, {user?.name?.split(' ')[0]}</h1>
          <p className="mt-2 text-slate-500">{instructor ? 'Manage your courses and learner outcomes.' : 'Continue your learning journey.'}</p>
        </div>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}><Icon size={21} /></div>
              <p className="mt-5 text-2xl font-bold">{value}</p>
              <p className="mt-1 text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </section>
        <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold">{instructor ? 'Getting started' : 'Learning activity'}</h2>
            <div className="mt-6 grid min-h-52 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <div><Clock3 className="mx-auto text-slate-400" /><p className="mt-3 font-medium">No activity yet</p><p className="mt-1 text-sm text-slate-500">{instructor ? 'Create your first course to populate this workspace.' : 'Enroll in a published course to begin.'}</p></div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold">Profile</h2>
            <div className="mt-5 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">{user?.name?.charAt(0)}</div><div><p className="font-semibold">{user?.name}</p><p className="text-sm capitalize text-slate-500">{user?.role}</p></div></div>
          </div>
        </section>
      </div>
    </div>
  )
}
