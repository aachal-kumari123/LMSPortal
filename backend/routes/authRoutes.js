const express = require('express')
const { rateLimit } = require('express-rate-limit')
const { register, login, me } = require('../controllers/authController')
const { authenticate } = require('../middleware/auth')
const mongoose = require('mongoose')

const router = express.Router()
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' }
})

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.get('/me', authenticate, me)

router.get('/dashboard', authenticate, async (request, response, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return response.status(503).json({ message: 'Database is unavailable' })
    }
    const db = mongoose.connection.db
    const id = request.user._id
    const collections = (name) => db.collection(name)
    let stats
    if (request.user.role === 'instructor') {
      stats = {
        totalCourses: await collections('courses').countDocuments({ instructorId: id }),
        publishedCourses: await collections('courses').countDocuments({ instructorId: id, status: 'Published' }),
        enrolledStudents: await collections('courses').distinct('enrolledStudents', { instructorId: id }).then((ids) => ids.length).catch(() => 0),
        quizzes: await collections('quizzes').countDocuments({ instructorId: id })
      }
    } else {
      stats = {
        availableCourses: await collections('courses').countDocuments({ status: 'Published' }),
        enrolledCourses: await collections('courses').countDocuments({ enrolledStudents: id }),
        completedQuizzes: await collections('attempts').countDocuments({ studentId: id, status: 'completed' }),
        averageScore: await collections('attempts').aggregate([
          { $match: { studentId: id, status: 'completed' } },
          { $group: { _id: null, average: { $avg: '$percentage' } } }
        ]).toArray().then((rows) => rows[0]?.average ?? null)
      }
    }
    response.json(stats)
  } catch (error) {
    next(error)
  }
})

module.exports = router
