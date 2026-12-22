require('dotenv').config()

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const connectDB = require('./config/db')

const app = express()

app.use(helmet())
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true)
    const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((item) => item.trim())
    callback(null, allowed.includes(origin))
  }
}))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false, limit: '1mb' }))
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/courses', require('./routes/courseRoutes'))
app.use('/api/materials', require('./routes/materialRoutes'))
app.use('/api/ai', require('./routes/aiRoutes'))
app.use('/api/enrollments', require('./routes/enrollmentRoutes'))
app.use('/api/quizzes', require('./routes/quizRoutes'))
app.use('/api/progress', require('./routes/progressRoutes'))

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    database: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected'
  })
})

app.use((_request, response) => {
  response.status(404).json({ message: 'API route not found' })
})

app.use((error, _request, response, _next) => {
  if (error.code === 'LIMIT_FILE_SIZE') return response.status(413).json({ message: 'File exceeds the 15 MB upload limit' })
  if (process.env.NODE_ENV !== 'test') console.error(error)
  response.status(error.status || error.statusCode || 500).json({
    message: error.status || error.statusCode ? error.message : 'An unexpected server error occurred'
  })
})

const port = process.env.PORT || 5000

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is not configured. Authentication will fail securely.')
}

connectDB()
  .catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`)
  })
  .finally(() => {
    app.listen(port, () => {
      console.log(`API server listening on http://localhost:${port}`)
    })
  })

module.exports = app
