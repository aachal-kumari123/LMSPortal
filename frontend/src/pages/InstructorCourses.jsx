import { useEffect, useState } from 'react'
import { Check, FileText, Plus, Sparkles, Trash2, Upload } from 'lucide-react'
import api from '../services/api'

export default function InstructorCourses() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [materials, setMaterials] = useState([])
  const [materialId, setMaterialId] = useState('')
  const [count, setCount] = useState(10)
  const [quiz, setQuiz] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'General' })

  const loadCourses = async () => {
    const { data } = await api.get('/courses/mine')
    setCourses(data)
    if (!courseId && data[0]) setCourseId(data[0]._id)
  }
  useEffect(() => { loadCourses().catch(() => setError('Unable to load courses')) }, [])

  useEffect(() => {
    setMaterials([])
    setMaterialId('')
    setQuiz(null)
    if (!courseId) return
    api.get(`/materials/course/${courseId}`).then(({ data }) => setMaterials(data)).catch(() => setError('Unable to load materials'))
  }, [courseId])

  const createCourse = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const { data } = await api.post('/courses', newCourse)
      setCourses((items) => [data, ...items])
      setCourseId(data._id)
      setNewCourse({ title: '', description: '', category: 'General' })
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to create course') }
  }

  const upload = async (event) => {
    event.preventDefault()
    const file = event.target.file.files[0]
    if (!file || !courseId) return setError('Select a course and document')
    const form = new FormData()
    form.append('file', file)
    form.append('courseId', courseId)
    setBusy('upload')
    setError('')
    try {
      await api.post('/materials', form)
      const { data } = await api.get(`/materials/course/${courseId}`)
      setMaterials(data)
      event.target.reset()
    } catch (requestError) { setError(requestError.response?.data?.message || 'Upload failed') }
    finally { setBusy('') }
  }

  const generate = async () => {
    if (!materialId) return setError('Select a study document')
    setBusy('generate')
    setError('')
    try {
      const { data } = await api.post('/ai/generate', { materialId, count })
      setQuiz({ id: data.quizId, questions: data.questions })
    } catch (requestError) { setError(requestError.response?.data?.message || 'Question generation failed') }
    finally { setBusy('') }
  }

  const updateQuestion = async (questionId, updates) => {
    setBusy(questionId)
    try {
      const { data } = await api.patch(`/ai/quizzes/${quiz.id}/questions/${questionId}`, updates)
      setQuiz((current) => ({ ...current, questions: current.questions.map((q) => q._id === questionId ? data : q) }))
    } catch (requestError) { setError(requestError.response?.data?.message || 'Update failed') }
    finally { setBusy('') }
  }

  const deleteQuestion = async (questionId) => {
    await api.delete(`/ai/quizzes/${quiz.id}/questions/${questionId}`)
    setQuiz((current) => ({ ...current, questions: current.questions.filter((q) => q._id !== questionId) }))
  }

  const approveQuestion = async (questionId) => {
    const { data } = await api.post(`/ai/quizzes/${quiz.id}/questions/${questionId}/approve`)
    setQuiz((current) => ({ ...current, questions: current.questions.map((q) => q._id === questionId ? data : q) }))
  }

  const publish = async () => {
    setBusy('publish')
    setError('')
    try { await api.post(`/ai/quizzes/${quiz.id}/publish`) }
    catch (requestError) { setError(requestError.response?.data?.message || 'Publish failed') }
    finally { setBusy('') }
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between"><div><p className="text-sm font-semibold text-indigo-600">Content workspace</p><h1 className="mt-1 text-3xl font-bold">Courses & AI quizzes</h1></div></div>
        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="mt-7 grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-5">
            <form onSubmit={createCourse} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 font-bold"><Plus size={18} /> New course</h2>
              <input className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Course title" required value={newCourse.title} onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })} />
              <input className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Category" value={newCourse.category} onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })} />
              <textarea className="mt-3 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Description" value={newCourse.description} onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })} />
              <button className="mt-3 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white">Create course</button>
            </form>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label className="text-sm font-semibold">Selected course</label>
              <select className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                <option value="">Select course</option>{courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
              </select>
            </div>
          </aside>
          <section className="space-y-5">
            <form onSubmit={upload} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 font-bold"><Upload size={18} /> Study material</h2>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input name="file" type="file" accept=".pdf,.doc,.docx" className="min-w-0 flex-1 rounded-xl border border-slate-300 p-2 text-sm" required />
                <button disabled={busy === 'upload'} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy === 'upload' ? 'Processing...' : 'Upload & extract'}</button>
              </div>
            </form>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 font-bold"><FileText size={18} /> Generate from document</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_100px_auto]">
                <select className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
                  <option value="">Select uploaded document</option>{materials.map((material) => <option key={material.id} value={material.id}>{material.fileName}</option>)}
                </select>
                <input type="number" min="1" max="20" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" value={count} onChange={(e) => setCount(e.target.value)} />
                <button onClick={generate} disabled={busy === 'generate'} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><Sparkles size={16} />{busy === 'generate' ? 'Generating...' : 'Generate'}</button>
              </div>
            </div>
            {quiz && (
              <div className="space-y-4">
                <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Review questions</h2><button onClick={publish} disabled={busy === 'publish'} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Publish approved quiz</button></div>
                {quiz.questions.map((question, index) => <QuestionCard key={question._id} question={question} index={index} busy={busy === question._id} onSave={updateQuestion} onDelete={deleteQuestion} onApprove={approveQuestion} />)}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function QuestionCard({ question, index, busy, onSave, onDelete, onApprove }) {
  const [draft, setDraft] = useState(question)
  useEffect(() => setDraft(question), [question])
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">{index + 1}. {question.question}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${question.approved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{question.approved ? 'Approved' : 'Draft'}</span>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-indigo-600">Edit question</summary>
        <div className="mt-4 space-y-3">
          <textarea className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
          {draft.options.map((option, optionIndex) => <input key={optionIndex} className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={option} onChange={(e) => setDraft({ ...draft, options: draft.options.map((item, i) => i === optionIndex ? e.target.value : item) })} />)}
          <input className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="Correct answer" value={draft.correctAnswer} onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })} />
          <textarea className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="Explanation" value={draft.explanation} onChange={(e) => setDraft({ ...draft, explanation: e.target.value })} />
          <input className="block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="Source reference" value={draft.sourceReference} onChange={(e) => setDraft({ ...draft, sourceReference: e.target.value })} />
          <button disabled={busy} onClick={() => onSave(question._id, draft)} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Save changes</button>
        </div>
      </details>
      <div className="mt-4 flex gap-2">
        <button onClick={() => onApprove(question._id)} className="flex items-center gap-1 rounded-lg border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-700"><Check size={15} />Approve</button>
        <button onClick={() => onDelete(question._id)} className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700"><Trash2 size={15} />Delete</button>
      </div>
    </div>
  )
}
