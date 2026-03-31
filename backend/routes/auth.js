import express from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.post('/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body
    
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' })
    }

    const user = new User({ email, password, name })
    await user.save()

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    
    res.status(201).json({
      token,
      user: { id: user._id, email: user.email, name: user.name, usageCount: user.usageCount }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const user = await User.findOne({ email })
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    
    res.json({
      token,
      user: { id: user._id, email: user.email, name: user.name, usageCount: user.usageCount }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.get('/profile', auth, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.name,
      usageCount: req.user.usageCount
    }
  })
})

export default router
