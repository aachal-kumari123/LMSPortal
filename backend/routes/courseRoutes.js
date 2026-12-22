const express = require('express')
const Course = require('../models/Course')
const { authenticate, authorize } = require('../middleware/auth')

const router = express.Router()
router.use(authenticate)

router.get('/published', authorize('student'), async (request, response, next) => {
  try {
    const { search = '', category = '' } = request.query
    const filter = { status: 'Published' }
    if (search) filter.title = { $regex: String(search).slice(0, 80), $options: 'i' }
    if (category) filter.category = String(category).slice(0, 80)
    const courses = await Course.find(filter).populate('instructorId', 'name email')
    response.json(courses.map((course) => ({
      ...course.toObject(),
      isEnrolled: course.enrolledStudents.some((id) => id.equals(request.user._id))
    })))
  } catch (error) { next(error) }
})

router.get('/mine', authorize('instructor'), async (request, response, next) => {
  try { response.json(await Course.find({ instructorId: request.user._id }).sort('-createdAt')) } catch (error) { next(error) }
})

router.get('/:courseId', async (request, response, next) => {
  try {
    const course = await Course.findById(request.params.courseId).populate('instructorId', 'name email')
    if (!course) return response.status(404).json({ message: 'Course not found' })
    const owns = request.user.role === 'instructor' && course.instructorId._id.equals(request.user._id)
    const enrolled = request.user.role === 'student' && course.enrolledStudents.some((id) => id.equals(request.user._id))
    if (course.status !== 'Published' && !owns) return response.status(404).json({ message: 'Course not found' })
    if (request.user.role === 'student' && !enrolled) return response.status(403).json({ message: 'Enroll in this course to view details' })
    response.json(course)
  } catch (error) { next(error) }
})

router.post('/', authorize('instructor'), async (request, response, next) => {
  try {
    const { title, description, category, difficulty } = request.body
    if (!title?.trim()) return response.status(400).json({ message: 'Course title is required' })
    const course = await Course.create({ title: title.trim(), description, category, difficulty, instructorId: request.user._id })
    response.status(201).json(course)
  } catch (error) { next(error) }
})

module.exports = router
