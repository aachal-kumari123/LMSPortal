const express = require('express')
const Course = require('../models/Course')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()
router.use(authenticate)

router.get('/my', authorize('student'), async (request, response, next) => {
  try {
    const courses = await Course.find({ enrolledStudents: request.user._id, status: 'Published' }).populate('instructorId', 'name')
    response.json(courses)
  } catch (error) { next(error) }
})

router.post('/:courseId', authorize('student'), async (request, response, next) => {
  try {
    const course = await Course.findOne({ _id: request.params.courseId, status: 'Published' })
    if (!course) return response.status(404).json({ message: 'Published course not found' })
    if (course.enrolledStudents.some((id) => id.equals(request.user._id))) {
      return response.status(409).json({ message: 'Already enrolled in this course' })
    }
    course.enrolledStudents.push(request.user._id)
    await course.save()
    response.status(201).json({ message: 'Enrolled successfully', courseId: course.id })
  } catch (error) { next(error) }
})

module.exports = router
