const mongoose = require('mongoose')

const materialSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  extractedText: { type: String, default: '' },
  uploadDate: { type: Date, default: Date.now }
}, { timestamps: true })

module.exports = mongoose.model('Material', materialSchema)
