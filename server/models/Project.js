const mongoose = require('mongoose')

const ProjectSchema = new mongoose.Schema({
  projectId: { type: String, required: true, unique: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  data: { type: Object, required: true }
}, { timestamps: true })

module.exports = mongoose.model('Project', ProjectSchema)
