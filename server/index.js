require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const projectsRoute = require('./routes/projects')
const authRoute = require('./routes/auth')

const app = express()
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '5mb' }))

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cipherstudio'

mongoose.connect(MONGODB_URI).then(() => console.log('MongoDB connected')).catch(err => {
	// Non-fatal for local development: log and continue with in-memory fallback
	console.error('MongoDB connection error', err && err.message ? err.message : err)
})

app.use('/api/auth', authRoute)
app.use('/api/projects', projectsRoute)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log('Server listening on', PORT))
