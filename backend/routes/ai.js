import express from 'express'
import OpenAI from 'openai'
import auth from '../middleware/auth.js'

const router = express.Router()

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured')
  }
  return new OpenAI({ apiKey })
}

router.post('/chat', auth, async (req, res) => {
  try {
    const { message, conversation } = req.body
    
    req.user.usageCount += 1
    await req.user.save()

    const openai = getOpenAIClient()

    const messages = [
      {
        role: "system",
        content: "You are an expert coding assistant. Provide helpful code suggestions and explanations. Be concise but thorough."
      },
      ...conversation.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      { role: "user", content: message }
    ]

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 2000,
      temperature: 0.1
    })

    const aiResponse = completion.choices[0].message.content
    res.json({ response: aiResponse })
  } catch (error) {
    console.error('AI Error:', error.message)
    res.status(500).json({ error: error.message || 'AI service unavailable' })
  }
})

router.get('/usage', auth, async (req, res) => {
  res.json({ usageCount: req.user.usageCount })
})

export default router
