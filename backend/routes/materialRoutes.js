const express = require('express')
const multer = require('multer')
const fs = require('fs')
const path = require('path')
const Course = require('../models/Course')
const Material = require('../models/Material')
const { authenticate, authorize } = require('../middleware/auth')
const { extractDocument } = require('../services/documentService')

const router = express.Router()
router.use(authenticate)

router.get('/student/course/:courseId', authorize('student'), async (request, response, next) => {
  try {
    const course = await Course.findOne({ _id: request.params.courseId, status: 'Published', enrolledStudents: request.user._id })
    if (!course) return response.status(403).json({ message: 'Enrolled access required' })
    const materials = await Material.find({ courseId: course._id }).sort('-uploadDate')
    response.json(materials.map(({ id, fileName, uploadDate }) => ({ id, fileName, uploadDate })))
  } catch (error) { next(error) }
})

router.get('/download/:materialId', authorize('student'), async (request, response, next) => {
  try {
    const material = await Material.findById(request.params.materialId)
    if (!material) return response.status(404).json({ message: 'Material not found' })
    const enrolled = await Course.exists({ _id: material.courseId, status: 'Published', enrolledStudents: request.user._id })
    if (!enrolled) return response.status(403).json({ message: 'Enrolled access required' })
    if (!fs.existsSync(material.filePath)) return response.status(404).json({ message: 'Stored file not found' })
    response.download(material.filePath, material.fileName)
  } catch (error) { next(error) }
})

const uploadDirectory = path.join(__dirname, '..', 'uploads')
fs.mkdirSync(uploadDirectory, { recursive: true })
const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename: (_request, file, done) => done(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
})
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_request, file, done) => {
    const allowed = ['.pdf', '.doc', '.docx']
    done(allowed.includes(path.extname(file.originalname).toLowerCase()) ? null : Object.assign(new Error('Only PDF, DOC and DOCX files are supported'), { status: 415 }), allowed.includes(path.extname(file.originalname).toLowerCase()))
  }
})

router.get('/course/:courseId', authorize('instructor'), async (request, response, next) => {
  try {
    const course = await Course.findOne({ _id: request.params.courseId, instructorId: request.user._id })
    if (!course) return response.status(404).json({ message: 'Course not found' })
    const materials = await Material.find({ courseId: course._id, instructorId: request.user._id }).sort('-uploadDate')
    response.json(materials.map(({ id, fileName, uploadDate }) => ({ id, fileName, uploadDate })))
  } catch (error) { next(error) }
})

router.post('/', authorize('instructor'), upload.single('file'), async (request, response, next) => {
  try {
    if (!request.file) return response.status(400).json({ message: 'Document file is required' })
    const course = await Course.findOne({ _id: request.body.courseId, instructorId: request.user._id })
    if (!course) {
      fs.unlinkSync(request.file.path)
      return response.status(404).json({ message: 'Course not found' })
    }
    let text
    try {
      text = await extractDocument(fs.readFileSync(request.file.path), request.file.mimetype, request.file.originalname)
    } catch (error) {
      fs.unlinkSync(request.file.path)
      throw error
    }
    const material = await Material.create({
      courseId: course._id,
      instructorId: request.user._id,
      fileName: request.file.originalname,
      filePath: request.file.path,
      extractedText: text
    })
    response.status(201).json({ id: material.id, fileName: material.fileName, uploadDate: material.uploadDate, extractedCharacters: text.length })
  } catch (error) { next(error) }
})

module.exports = router
