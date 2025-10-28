const { randomUUID } = require('crypto')

const users = new Map() // email -> { id, email, passwordHash }
const usersById = new Map()
const projects = new Map() // projectId -> { projectId, data, owner }

module.exports = {
  async createUser({ email, passwordHash }){
    if (users.has(email)) throw new Error('user exists')
    const id = randomUUID()
    const u = { id, email, passwordHash }
    users.set(email, u)
    usersById.set(id, u)
    return u
  },
  async findUserByEmail(email){
    return users.get(email) || null
  },
  async findUserById(id){
    return usersById.get(id) || null
  },
  async saveProject({ projectId, data, owner }){
    const p = { projectId, data, owner }
    projects.set(projectId, p)
    return p
  },
  async findProject(projectId){
    return projects.get(projectId) || null
  },
  async deleteProject(projectId){
    return projects.delete(projectId)
  }
}
