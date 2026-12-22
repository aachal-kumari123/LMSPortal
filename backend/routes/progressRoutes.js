const express = require('express')
const Course = require('../models/Course')
const Attempt = require('../models/Attempt')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()
router.use(authenticate, authorize('student'))

router.get('/', async (request, response, next) => {
  try {
    const enrolled = await Course.find({ enrolledStudents: request.user._id, status: 'Published' }).select('title')
    const attempts = await Attempt.find({ studentId: request.user._id }).populate('quizId', 'title courseId')
    const completed = attempts.filter((attempt) => attempt.status === 'completed')
    const average = completed.length ? completed.reduce((sum, attempt) => sum + attempt.percentage, 0) / completed.length : 0
    response.json({
      enrolledCourseCount: enrolled.length,
      completedQuizCount: completed.length,
      averagePercentage: Math.round(average * 100) / 100,
      courseProgress: enrolled.map((course) => ({
        courseId: course.id,
        title: course.title,
        completedAttempts: completed.filter((attempt) => attempt.quizId?.courseId?.equals(course._id)).length
      })),
      attempts
    })
  } catch (error) { next(error) }
})

module.exports = router
