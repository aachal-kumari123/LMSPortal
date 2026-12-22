const jwt = require('jsonwebtoken')
const User = require('../models/User')

const createToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
})

exports.register = async (request, response, next) => {
  try {
    if (!process.env.JWT_SECRET) return response.status(503).json({ message: 'Authentication is not configured on the server' })
    const { name, email, password, role } = request.body
    if (!name || !email || !password || !['instructor', 'student'].includes(role)) {
      return response.status(400).json({ message: 'Name, email, password and a valid role are required' })
    }
    if (password.length < 8) return response.status(400).json({ message: 'Password must be at least 8 characters' })
    if (await User.findOne({ email: email.toLowerCase().trim() })) {
      return response.status(409).json({ message: 'An account with this email already exists' })
    }
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password, role })
    response.status(201).json({ token: createToken(user), user: publicUser(user) })
  } catch (error) {
    next(error)
  }
}

exports.login = async (request, response, next) => {
  try {
    if (!process.env.JWT_SECRET) return response.status(503).json({ message: 'Authentication is not configured on the server' })
    const { email, password } = request.body
    if (!email || !password) return response.status(400).json({ message: 'Email and password are required' })
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return response.status(401).json({ message: 'Invalid email or password' })
    }
    response.json({ token: createToken(user), user: publicUser(user) })
  } catch (error) {
    next(error)
  }
}

exports.me = async (request, response) => {
  response.json({ user: publicUser(request.user) })
}
