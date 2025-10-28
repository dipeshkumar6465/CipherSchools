import React, { createContext, useState, useEffect, useCallback } from 'react'
import { loadProjectFromStorage, saveProjectToStorage } from '../utils/storage'
import debounce from '../utils/debounce'

export const ProjectContext = createContext()

function makeTemplate(){
  return {
    files: {
      'src/App.jsx': `export default function App(){\n  return <div style={{padding:20}}>\n    <h1>Hello CipherStudio</h1>\n    <p>Edit this file to get started.</p>\n  </div>\n}`,
      'src/index.jsx': `import React from 'react'\nimport { createRoot } from 'react-dom/client'\nimport App from './App'\n\ncreateRoot(document.getElementById('root')).render(<App />)`,
      'index.html': `<!doctype html>\n<html>\n  <body>\n    <div id="root"></div>\n  </body>\n</html>`
    },
    activeFile: 'src/App.jsx',
    meta: { title: 'New Project' }
  }
}

export function ProjectProvider({ children }){
  // history stack for undo/redo
  const [past, setPast] = useState([])
  const [present, setPresent] = useState({})
  const [future, setFuture] = useState([])
  const [projects, setProjectsState] = useState({})
  const [activeProjectId, setActiveProjectId] = useState(null)

  useEffect(() => {
    const saved = loadProjectFromStorage()
    if (saved) {
      setProjectsState(saved.projects || {})
      setPresent(saved.projects || {})
      setActiveProjectId(saved.lastProjectId || Object.keys(saved.projects || {})[0] || null)
    } else {
      const id = Date.now().toString(36)
      const init = { [id]: makeTemplate() }
      setProjectsState(init)
      setPresent(init)
      setActiveProjectId(id)
    }
  }, [])

  // persist present projects
  useEffect(() => {
    saveProjectToStorage({ projects: present, lastProjectId: activeProjectId })
  }, [present, activeProjectId])

  // autosave toggle
  const [autosave, setAutosave] = useState(true)

  const debouncedSave = useCallback(debounce((p, id) => {
    saveProjectToStorage({ projects: p, lastProjectId: id })
  }, 500), [])

  useEffect(() => {
    if (autosave) debouncedSave(projects, activeProjectId)
  }, [projects, activeProjectId, autosave, debouncedSave])

  // History helpers
  const applyChange = (updater) => {
    setPresent(prevPresent => {
      const prev = JSON.parse(JSON.stringify(prevPresent))
      const next = updater(JSON.parse(JSON.stringify(prevPresent)))
      setPast(p => [...p, prev])
      setFuture([])
      setProjectsState(next)
      return next
    })
  }

  const createProject = (id) => {
    const newId = id || Date.now().toString(36)
    applyChange(prev => ({ ...prev, [newId]: makeTemplate() }))
    setActiveProjectId(newId)
  }

  const setProjectTitle = (projectId, title) => {
    applyChange(prev => ({ ...prev, [projectId]: { ...prev[projectId], meta: { ...prev[projectId].meta, title } } }))
  }

  const updateFile = (projectId, path, content) => {
    applyChange(prev => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        files: { ...prev[projectId].files, [path]: content }
      }
    }))
  }

  const saveCurrentToStorage = () => {
    saveProjectToStorage({ projects: present, lastProjectId: activeProjectId })
  }

  const exportProjectJson = (projectId) => {
    const p = projects[projectId]
    if (!p) return null
    return JSON.stringify(p)
  }

  const importProjectJson = (projectId, json) => {
    try{
      const data = typeof json === 'string' ? JSON.parse(json) : json
      applyChange(prev => ({ ...prev, [projectId]: data }))
      setActiveProjectId(projectId)
      return true
    }catch(e){ return false }
  }

  const deleteFile = (projectId, path) => {
    applyChange(prev => {
      const copy = { ...prev }
      const files = { ...copy[projectId].files }
      delete files[path]
      copy[projectId] = { ...copy[projectId], files }
      return copy
    })
  }

  const canUndo = past.length > 0
  const canRedo = future.length > 0

  const undo = () => {
    setPast(p => {
      if (p.length === 0) return p
      const last = p[p.length - 1]
      setFuture(f => [present, ...f])
      setPresent(last)
      setProjectsState(last)
      return p.slice(0, p.length - 1)
    })
  }

  const redo = () => {
    setFuture(f => {
      if (f.length === 0) return f
      const next = f[0]
      setPast(p => [...p, present])
      setPresent(next)
      setProjectsState(next)
      return f.slice(1)
    })
  }

  const value = { projects: present, activeProjectId, setActiveProjectId, createProject, updateFile, deleteFile, setProjects: setProjectsState,
    saveCurrentToStorage, exportProjectJson, importProjectJson, autosave, setAutosave, setProjectTitle, undo, redo, canUndo, canRedo }
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
}
