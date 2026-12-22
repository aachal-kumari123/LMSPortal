const mongoose = require('mongoose')

const attemptSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
  startTime: { type: Date, required: true },
  endTime: Date,
  deadline: { type: Date, required: true },
  presentation: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    question: String,
    options: [{ id: String, text: String }]
  }],
  answers: [{ questionId: mongoose.Schema.Types.ObjectId, optionId: String }],
  score: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  status: { type: String, enum: ['in_progress', 'completed', 'expired'], default: 'in_progress' }
}, { timestamps: true })

attemptSchema.index({ studentId: 1, quizId: 1 }, { unique: true })

module.exports = mongoose.model('Attempt', attemptSchema)
