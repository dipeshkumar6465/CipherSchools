import React, { useContext, useState } from 'react'
import { ProjectContext } from '../context/ProjectContext'
import { AuthContext } from '../context/AuthContext'
import { useToasts } from './Toasts'
import AuthModal from './AuthModal'
import { saveProjectToServer, loadProjectFromServer } from '../utils/api'

export default function Topbar(){
  const { createProject, projects, activeProjectId, saveCurrentToStorage, exportProjectJson, importProjectJson, autosave, setAutosave, setProjectTitle, undo, redo, canUndo, canRedo } = useContext(ProjectContext)
  const { token, email, logout } = useContext(AuthContext)
  const [importText, setImportText] = useState('')
  const project = projects[activeProjectId]
  const title = project?.meta?.title || ''
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleInput, setTitleInput] = useState(title)
  const [authOpen, setAuthOpen] = useState(false)

  const { addToast } = useToasts()

  const handleExport = () => {
    if (!activeProjectId) return
    const json = exportProjectJson(activeProjectId)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${activeProjectId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    if (!importText) return alert('Paste project JSON into the import box')
    const id = prompt('Enter project ID to import as (will overwrite if exists)')
    if (!id) return
    const ok = importProjectJson(id, importText)
    if (ok) alert('Imported')
    else alert('Invalid JSON')
  }

  const saveTitle = () => {
    if (!activeProjectId) return
    setProjectTitle(activeProjectId, titleInput)
    setEditingTitle(false)
  }

  return (
    <div className="topbar">
      <div className="brand">
        CipherStudio
        <div style={{fontSize:12, opacity:0.8}}>
          {editingTitle ? (
            <span>
              <input value={titleInput} onChange={e => setTitleInput(e.target.value)} style={{width:200}} />
              <button onClick={saveTitle}>Save</button>
              <button onClick={() => { setEditingTitle(false); setTitleInput(title) }}>Cancel</button>
            </span>
          ) : (
            <span style={{marginLeft:8}}>
              <strong>{title || 'Untitled Project'}</strong>
              <button onClick={() => setEditingTitle(true)} style={{marginLeft:8}}>Edit</button>
            </span>
          )}
        </div>
      </div>
      <div className="actions">
        <button onClick={() => { undo(); addToast('Undone') }} disabled={!canUndo}>Undo</button>
        <button onClick={() => { redo(); addToast('Redone') }} disabled={!canRedo}>Redo</button>
        <button onClick={() => createProject()}>New Project</button>
        <button onClick={() => { saveCurrentToStorage(); addToast('Saved') }}>Save</button>
        <button onClick={handleExport}>Export</button>
        <button onClick={async () => {
          if (!token) return addToast('You must be logged in to save to server')
          if (!activeProjectId) return addToast('No project to save')
          try{
            await saveProjectToServer(activeProjectId, projects[activeProjectId])
            addToast('Saved to server')
          }catch(e){ addToast('Save failed') }
        }} disabled={!token}>Save to Server</button>
        <button onClick={async () => {
          if (!token) return setAuthOpen(true)
          const id = prompt('Enter projectId to load')
          if (!id) return
          try{
            const data = await loadProjectFromServer(id)
            // import into local state
            importProjectJson(id, JSON.stringify(data))
            addToast('Loaded from server')
          }catch(e){ addToast('Load failed') }
        }} disabled={!token}>Load from Server</button>
        <input placeholder="Paste JSON to import" value={importText} onChange={e => setImportText(e.target.value)} style={{width:260}} />
        <button onClick={handleImport}>Import</button>
        <label style={{marginLeft:8}}>
          Autosave
          <input type="checkbox" checked={autosave} onChange={e => setAutosave(e.target.checked)} />
        </label>
        <span className="project-id">{activeProjectId ? `Project: ${activeProjectId}` : 'No project'}</span>
        <div style={{marginLeft:12}}>
          {token ? (
            <span>
              <strong style={{marginRight:8}}>{email}</strong>
              <button onClick={() => { logout(); addToast('Logged out') }}>Logout</button>
            </span>
          ) : (
            <button onClick={() => setAuthOpen(true)}>Login / Register</button>
          )}
        </div>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </div>
    </div>
  )
}
