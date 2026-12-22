const mongoose = require('mongoose')

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not configured. API database operations will be unavailable.')
    return null
  }

  const connection = await mongoose.connect(process.env.MONGODB_URI)
  console.log(`MongoDB connected: ${connection.connection.host}`)
  return connection
}

module.exports = connectDB
