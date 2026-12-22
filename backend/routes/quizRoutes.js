const express = require('express')
const crypto = require('crypto')
const Quiz = require('../models/Quiz')
const Course = require('../models/Course')
const Attempt = require('../models/Attempt')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()
router.use(authenticate)

const shuffle = (items) => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

router.get('/course/:courseId', authorize('student'), async (request, response, next) => {
  try {
    const enrolled = await Course.exists({ _id: request.params.courseId, status: 'Published', enrolledStudents: request.user._id })
    if (!enrolled) return response.status(403).json({ message: 'Enrolled access required' })
    const quizzes = await Quiz.find({ courseId: request.params.courseId, status: 'Published' })
      .select('title duration questions')
    response.json(quizzes.map((quiz) => ({ id: quiz.id, title: quiz.title, duration: quiz.duration, questionCount: quiz.questions.filter((q) => q.approved).length })))
  } catch (error) { next(error) }
})

router.post('/:quizId/start', authorize('student'), async (request, response, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: request.params.quizId, status: 'Published' })
    if (!quiz) return response.status(404).json({ message: 'Published quiz not found' })
    const enrolled = await Course.exists({ _id: quiz.courseId, status: 'Published', enrolledStudents: request.user._id })
    if (!enrolled) return response.status(403).json({ message: 'Enrolled access required' })
    if (await Attempt.exists({ studentId: request.user._id, quizId: quiz._id })) return response.status(409).json({ message: 'This quiz has already been attempted' })

    const startTime = new Date()
    const presentation = shuffle(quiz.questions.filter((q) => q.approved)).map((question) => ({
      questionId: question._id,
      question: question.question,
      options: shuffle(question.options).map((text) => ({ id: crypto.randomUUID(), text }))
    }))
    const deadline = new Date(startTime.getTime() + quiz.duration * 60 * 1000)
    const attempt = await Attempt.create({ studentId: request.user._id, quizId: quiz._id, startTime, deadline, presentation })
    response.status(201).json({
      attemptId: attempt.id,
      startTime,
      deadline,
      durationMinutes: quiz.duration,
      questions: presentation
    })
  } catch (error) { next(error) }
})

router.post('/:quizId/submit', authorize('student'), async (request, response, next) => {
  try {
    const quiz = await Quiz.findById(request.params.quizId)
    if (!quiz) return response.status(404).json({ message: 'Quiz not found' })
    const attempt = await Attempt.findOne({ studentId: request.user._id, quizId: quiz._id })
    if (!attempt) return response.status(404).json({ message: 'Quiz attempt not found' })
    if (attempt.status !== 'in_progress') return response.status(409).json({ message: 'This attempt has already been submitted' })
    if (new Date() > attempt.deadline) {
      attempt.status = 'expired'
      attempt.endTime = new Date()
      await attempt.save()
      return response.status(410).json({ message: 'The permitted quiz deadline has passed' })
    }

    const answers = Array.isArray(request.body.answers) ? request.body.answers : []
    const seenQuestions = new Set()
    const normalized = []
    for (const answer of answers) {
      if (!answer?.questionId || !answer?.optionId || seenQuestions.has(answer.questionId)) return response.status(400).json({ message: 'Invalid or duplicate answers' })
      seenQuestions.add(answer.questionId)
      const presented = attempt.presentation.find((item) => item.questionId.toString() === answer.questionId)
      if (!presented || !presented.options.some((option) => option.id === answer.optionId)) return response.status(400).json({ message: 'Answer references a question or option not in this attempt' })
      normalized.push({ questionId: presented.questionId, optionId: answer.optionId })
    }

    let score = 0
    const review = attempt.presentation.map((presented) => {
      const question = quiz.questions.id(presented.questionId)
      const answer = normalized.find((item) => item.questionId.toString() === presented.questionId.toString())
      const selected = presented.options.find((option) => option.id === answer?.optionId)
      const correct = selected?.text === question.correctAnswer
      if (correct) score++
      return {
        questionId: presented.questionId,
        question: question.question,
        selectedAnswer: selected?.text || null,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        correct
      }
    })
    const percentage = attempt.presentation.length ? (score / attempt.presentation.length) * 100 : 0
    attempt.answers = normalized
    attempt.score = score
    attempt.percentage = percentage
    attempt.status = 'completed'
    attempt.endTime = new Date()
    await attempt.save()
    response.json({ score, total: attempt.presentation.length, percentage: Math.round(percentage * 100) / 100, passed: percentage >= 60, review })
  } catch (error) { next(error) }
})

router.get('/attempts/history', authorize('student'), async (request, response, next) => {
  try {
    const attempts = await Attempt.find({ studentId: request.user._id }).populate('quizId', 'title').sort('-createdAt')
    response.json(attempts)
  } catch (error) { next(error) }
})

module.exports = router
