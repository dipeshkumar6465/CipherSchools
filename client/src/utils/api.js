export async function saveProjectToServer(projectId, data){
  const token = localStorage.getItem('cipher_token')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers,
    body: JSON.stringify({ projectId, data })
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Save failed')
  return res.json()
}

export async function loadProjectFromServer(projectId){
  const token = localStorage.getItem('cipher_token')
  const headers = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, { headers })
  if (!res.ok) throw new Error((await res.json()).error || 'Load failed')
  const payload = await res.json()
  return payload.project
}

export async function deleteProjectOnServer(projectId){
  const token = localStorage.getItem('cipher_token')
  const headers = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE', headers })
  if (!res.ok) throw new Error((await res.json()).error || 'Delete failed')
  return res.json()
}
