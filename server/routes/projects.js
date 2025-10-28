const express = require('express')
const router = express.Router()
let Project
try { Project = require('../models/Project') } catch(e) { Project = null }
const auth = require('../middleware/auth')
const inMemory = require('../inMemoryStore')

// Create or update project
// Create or update project (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { projectId, data } = req.body
    if (!projectId || !data) return res.status(400).json({ error: 'projectId and data required' })
    if (Project) {
      let p = await Project.findOne({ projectId })
      if (!p) p = new Project({ projectId, data, owner: req.userId })
      else {
        if (!p.owner || p.owner.toString() !== req.userId) return res.status(403).json({ error: 'forbidden' })
        p.data = data
      }
      await p.save()
      res.json({ ok: true, projectId })
    } else {
      const existing = await inMemory.findProject(projectId)
      if (existing && existing.owner && existing.owner !== req.userId) return res.status(403).json({ error: 'forbidden' })
      await inMemory.saveProject({ projectId, data, owner: req.userId })
      res.json({ ok: true, projectId })
    }
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'server error' })
  }
})

// Get project
// Get project (authenticated)
router.get('/:id', auth, async (req, res) => {
  try {
    if (Project) {
      const p = await Project.findOne({ projectId: req.params.id })
      if (!p) return res.status(404).json({ error: 'not found' })
      if (p.owner && p.owner.toString() !== req.userId) return res.status(403).json({ error: 'forbidden' })
      res.json({ project: p.data })
    } else {
      const p = await inMemory.findProject(req.params.id)
      if (!p) return res.status(404).json({ error: 'not found' })
      if (p.owner && p.owner !== req.userId) return res.status(403).json({ error: 'forbidden' })
      res.json({ project: p.data })
    }
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'server error' })
  }
})

// Delete project
// Delete project (authenticated, owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (Project) {
      const p = await Project.findOne({ projectId: req.params.id })
      if (!p) return res.status(404).json({ error: 'not found' })
      if (!p.owner || p.owner.toString() !== req.userId) return res.status(403).json({ error: 'forbidden' })
      await Project.deleteOne({ projectId: req.params.id })
      res.json({ ok: true })
    } else {
      const p = await inMemory.findProject(req.params.id)
      if (!p) return res.status(404).json({ error: 'not found' })
      if (!p.owner || p.owner !== req.userId) return res.status(403).json({ error: 'forbidden' })
      await inMemory.deleteProject(req.params.id)
      res.json({ ok: true })
    }
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'server error' })
  }
})

module.exports = router
