import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Download, Play } from 'lucide-react'
import api from '../services/api'

export default function StudentCourse() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [materials, setMaterials] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get(`/courses/${courseId}`), api.get(`/materials/student/course/${courseId}`), api.get(`/quizzes/course/${courseId}`)])
      .then(([courseResponse, materialResponse, quizResponse]) => { setCourse(courseResponse.data); setMaterials(materialResponse.data); setQuizzes(quizResponse.data) })
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load course'))
  }, [courseId])

  const startQuiz = async (quizId) => {
    try {
      const { data } = await api.post(`/quizzes/${quizId}/start`)
      sessionStorage.setItem(`attempt-${quizId}`, JSON.stringify(data))
      window.location.href = `/student/quiz/${quizId}`
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to start quiz') }
  }

  const downloadMaterial = async (material) => {
    try {
      const response = await api.get(`/materials/download/${material.id}`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = material.fileName
      link.click()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      const blob = requestError.response?.data
      if (blob instanceof Blob) {
        try { const payload = JSON.parse(await blob.text()); setError(payload.message || 'Unable to download material') }
        catch { setError('Unable to download material') }
      } else {
        setError(requestError.response?.data?.message || 'Unable to download material')
      }
    }
  }

  if (!course && !error) return <div className="p-8 text-slate-500">Loading course...</div>
  if (error) return <div className="p-8"><div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div></div>

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold text-indigo-600">{course.category}</p>
        <h1 className="mt-1 text-3xl font-bold">{course.title}</h1>
        <p className="mt-3 max-w-3xl text-slate-600">{course.description}</p>
        <p className="mt-3 text-sm text-slate-500">Instructor: {course.instructorId?.name}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Study materials</h2>
            <div className="mt-4 space-y-2">{materials.map((material) => <button key={material.id} onClick={() => downloadMaterial(material)} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-3 text-sm"><span>{material.fileName}</span><Download size={17} /></button>)}
              {!materials.length && <p className="text-sm text-slate-500">No materials uploaded.</p>}</div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Quizzes</h2>
            <div className="mt-4 space-y-2">{quizzes.map((quiz) => <div key={quiz.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><div><p className="text-sm font-semibold">{quiz.title}</p><p className="text-xs text-slate-500">{quiz.questionCount} questions · {quiz.duration} min</p></div><button onClick={() => startQuiz(quiz.id)} className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-600 text-white"><Play size={16} /></button></div>)}
              {!quizzes.length && <p className="text-sm text-slate-500">No published quizzes.</p>}</div>
          </section>
        </div>
      </div>
    </div>
  )
}
