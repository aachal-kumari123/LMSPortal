import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'

export default function StudentQuiz() {
  const { quizId } = useParams()
  const stored = useMemo(() => {
    try { return JSON.parse(sessionStorage.getItem(`attempt-${quizId}`)) } catch { return null }
  }, [quizId])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [remaining, setRemaining] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!stored) return
    const tick = () => setRemaining(Math.max(0, Math.ceil((new Date(stored.deadline).getTime() - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [stored])

  if (!stored) return <div className="p-8">Start this quiz from the course page.</div>
  if (result) return <div className="p-4 sm:p-8"><div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6"><p className="text-sm font-semibold text-indigo-600">Quiz result</p><h1 className="mt-2 text-3xl font-bold">{result.percentage}% · {result.passed ? 'Passed' : 'Not passed'}</h1><p className="mt-2 text-slate-500">{result.score} correct out of {result.total}</p>
    <div className="mt-6 space-y-3">{result.review.map((item) => <div key={item.questionId} className={`rounded-xl border p-4 ${item.correct ? 'border-emerald-200' : 'border-red-200'}`}><p className="font-semibold">{item.question}</p><p className="mt-2 text-sm">Your answer: {item.selectedAnswer || 'No answer'}</p><p className="text-sm">Correct answer: {item.correctAnswer}</p><p className="mt-2 text-sm text-slate-500">{item.explanation}</p></div>)}</div>
  </div></div>

  const question = stored.questions[index]
  const submit = async () => {
    if (!window.confirm('Submit this quiz?')) return
    const payload = Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId }))
    try {
      const { data } = await api.post(`/quizzes/${quizId}/submit`, { answers: payload })
      setResult(data)
      sessionStorage.removeItem(`attempt-${quizId}`)
    } catch (requestError) { setError(requestError.response?.data?.message || 'Submission failed') }
  }
  const format = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <div className="p-4 sm:p-8">
      <div className="mx-auto max-w-3xl">
        {error && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="flex items-center justify-between"><p className="font-bold">Question {index + 1} of {stored.questions.length}</p><p className="rounded-xl bg-slate-950 px-3 py-2 text-sm font-bold text-white">{format(remaining)}</p></div>
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
          <h1 className="text-xl font-bold">{question.question}</h1>
          <div className="mt-5 space-y-3">{question.options.map((option) => <label key={option.id} className={`block cursor-pointer rounded-xl border p-3 ${answers[question.questionId] === option.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300'}`}><input type="radio" className="mr-3" name={question.questionId} checked={answers[question.questionId] === option.id} onChange={() => setAnswers({ ...answers, [question.questionId]: option.id })} />{option.text}</label>)}</div>
        </div>
        <div className="mt-5 flex justify-between"><button disabled={index === 0} onClick={() => setIndex(index - 1)} className="rounded-xl border px-4 py-2 disabled:opacity-40">Previous</button>{index < stored.questions.length - 1 ? <button onClick={() => setIndex(index + 1)} className="rounded-xl bg-indigo-600 px-4 py-2 text-white">Next</button> : <button onClick={submit} className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Submit quiz</button>}</div>
      </div>
    </div>
  )
}
