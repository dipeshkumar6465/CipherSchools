let fetchImpl
try { fetchImpl = global.fetch || require('node-fetch') } catch(e) { fetchImpl = global.fetch }
(async ()=>{
  const base = 'http://localhost:5000'
  const email = `e2e_${Date.now()}@example.com`
  const pass = 'TestPass123!'
  console.log('Registering', email)
  let res = await fetchImpl(base + '/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password: pass }) })
  console.log('Register status', res.status)
  console.log(await res.text())
  console.log('Logging in')
  res = await fetchImpl(base + '/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password: pass }) })
  const login = await res.json()
  console.log('Login status', res.status, 'body', login)
  const token = login.token
  console.log('Token length', token && token.length)
  console.log('Saving project')
  const projectId = 'node-e2e-' + Date.now()
  const data = { meta:{ title: 'Node E2E' }, files: { 'index.js': { code: "console.log('hello')" } } }
  res = await fetchImpl(base + '/api/projects', { method:'POST', headers:{'Content-Type':'application/json', 'Authorization': `Bearer ${token}`}, body: JSON.stringify({ projectId, data }) })
  console.log('Save status', res.status, await res.text())
  console.log('Loading project')
  res = await fetchImpl(base + '/api/projects/' + projectId, { headers: { 'Authorization': `Bearer ${token}` } })
  console.log('Load status', res.status, await res.text())
})().catch(e=>{ console.error('E2E error', e) })
