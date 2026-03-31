import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

import authRoutes from './routes/auth.js'
import aiRoutes from './routes/ai.js'

if (!process.env.OPENAI_API_KEY) {
  console.warn('Warning: OPENAI_API_KEY is not set in .env file')
}

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cursor-ai')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err))

app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Cursor AI API running' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
