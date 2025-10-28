const express = require('express')
const router = express.Router()
let User
try { User = require('../models/User') } catch(e){ User = null }
const inMemory = require('../inMemoryStore')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

router.post('/register', async (req, res) => {
  try{
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'email and password required' })
    if (User) {
      const existing = await User.findOne({ email })
      if (existing) return res.status(400).json({ error: 'user exists' })
      const passwordHash = await bcrypt.hash(password, 10)
      const user = new User({ email, passwordHash })
      await user.save()
      const token = jwt.sign({ sub: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      res.json({ token })
    } else {
      const existing = await inMemory.findUserByEmail(email)
      if (existing) return res.status(400).json({ error: 'user exists' })
      const passwordHash = await bcrypt.hash(password, 10)
      const user = await inMemory.createUser({ email, passwordHash })
      const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      res.json({ token })
    }
  }catch(e){ console.error(e); res.status(500).json({ error: 'server error' }) }
})

router.post('/login', async (req, res) => {
  try{
    const { email, password } = req.body
    if (User) {
      const user = await User.findOne({ email })
      if (!user) return res.status(400).json({ error: 'invalid' })
      const ok = await bcrypt.compare(password, user.passwordHash)
      if (!ok) return res.status(400).json({ error: 'invalid' })
      const token = jwt.sign({ sub: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      res.json({ token })
    } else {
      const user = await inMemory.findUserByEmail(email)
      if (!user) return res.status(400).json({ error: 'invalid' })
      const ok = await bcrypt.compare(password, user.passwordHash)
      if (!ok) return res.status(400).json({ error: 'invalid' })
      const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
      res.json({ token })
    }
  }catch(e){ console.error(e); res.status(500).json({ error: 'server error' }) }
})

module.exports = router
