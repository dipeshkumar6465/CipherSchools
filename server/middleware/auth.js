const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

module.exports = function(req, res, next){
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'no auth' })
  const parts = auth.split(' ')
  if (parts.length !== 2) return res.status(401).json({ error: 'bad auth' })
  const token = parts[1]
  try{
    const payload = jwt.verify(token, JWT_SECRET)
    req.userId = payload.sub
    next()
  }catch(e){ return res.status(401).json({ error: 'invalid token' }) }
}
