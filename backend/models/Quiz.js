const mongoose = require('mongoose')

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true, validate: { validator: (value) => value.length === 4, message: 'Four options are required' } },
  correctAnswer: { type: String, required: true },
  explanation: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  sourceReference: { type: String, required: true },
  approved: { type: Boolean, default: false }
}, { _id: true })

const quizSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  materialId: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true },
  title: { type: String, default: 'AI Generated Quiz' },
  duration: { type: Number, default: 30 },
  questions: [questionSchema],
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' }
}, { timestamps: true })

module.exports = mongoose.model('Quiz', quizSchema)
