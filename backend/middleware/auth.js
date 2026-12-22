const jwt = require('jsonwebtoken')
const User = require('../models/User')

const authenticate = async (request, response, next) => {
  const authorization = request.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null
  if (!token) return response.status(401).json({ message: 'Authentication required' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub)
    if (!user) return response.status(401).json({ message: 'User no longer exists' })
    request.user = user
    next()
  } catch (_error) {
    response.status(401).json({ message: 'Invalid or expired authentication token' })
  }
}

const authorize = (...roles) => (request, response, next) => {
  if (!roles.includes(request.user.role)) {
    return response.status(403).json({ message: 'You do not have permission to access this resource' })
  }
  next()
}

module.exports = { authenticate, authorize }
