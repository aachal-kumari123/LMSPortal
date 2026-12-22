import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'
import api from '../services/api'

export default function StudentCourses() {
  const [courses, setCourses] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    const params = {}
    if (search) params.search = search
    if (category) params.category = category
    const { data } = await api.get('/courses/published', { params })
    setCourses(data)
  }
  useEffect(() => { load().catch(() => setError('Unable to load courses')) }, [])

  const enroll = async (courseId) => {
    setError('')
    try {
      await api.post(`/enrollments/${courseId}`)
      await load()
    } catch (requestError) { setError(requestError.response?.data?.message || 'Enrollment failed') }
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Browse courses</h1>
        <p className="mt-2 text-slate-500">Explore published learning experiences.</p>
        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="mt-6 flex gap-3">
          <div className="relative flex-1"><Search className="absolute left-3 top-3 text-slate-400" size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3" placeholder="Search courses" /></div>
          <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-40 rounded-xl border border-slate-300 px-3" placeholder="Category" />
          <button onClick={load} className="rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white">Apply</button>
        </div>
        <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article key={course._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><BookOpen size={20} /></div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-indigo-600">{course.category}</p>
              <h2 className="mt-1 font-bold">{course.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-slate-500">{course.description || 'No description provided.'}</p>
              <p className="mt-4 text-xs text-slate-500">Instructor: {course.instructorId?.name || 'Unknown'}</p>
              {course.isEnrolled
                ? <Link to={`/student/course/${course._id}`} className="mt-5 block w-full rounded-xl bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white">View course</Link>
                : <button onClick={() => enroll(course._id)} className="mt-5 w-full rounded-xl border border-indigo-600 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50">Enroll</button>}
            </article>
          ))}
          {!courses.length && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No published courses match your filters.</div>}
        </div>
      </div>
    </div>
  )
}
