import React, { useContext, useState } from 'react'
import { ProjectContext } from '../context/ProjectContext'
import Modal from './Modal'
import { useToasts } from './Toasts'

export default function FileExplorer(){
  const { projects, activeProjectId, setActiveProjectId, setProjects, deleteFile } = useContext(ProjectContext)
  const project = projects[activeProjectId]
  if (!project) return <div className="file-explorer">No project</div>

  const files = Object.keys(project.files)

  const [addState, setAddState] = useState({ open:false, path:'', content:'', overwriteChecked:false })

  const openAdd = () => {
    setAddState({ open:true, path: 'src/NewComponent.jsx', content: `export default function NewComponent(){\n  return <div>New file</div>\n}`, overwriteChecked:false })
  }

  const { addToast } = useToasts()

  const doAdd = () => {
    const { path, content, overwriteChecked } = addState
    if (!path) return setAddState({ open:false, path:'', content:'', overwriteChecked:false })
    setProjects(prev => {
      const before = JSON.parse(JSON.stringify(prev))
      const copy = { ...prev }
      const files = { ...copy[activeProjectId].files }
      const exists = !!files[path]
      if (exists && !overwriteChecked) return prev
      files[path] = content
      copy[activeProjectId] = { ...copy[activeProjectId], files }
      // schedule toast with undo
      addToast(`Created ${path}`, { undo: () => setProjects(before) })
      return copy
    })
    setAddState({ open:false, path:'', content:'', overwriteChecked:false })
  }

  const [renameState, setRenameState] = useState({ open: false, oldPath: '', newPath: '', overwriteChecked: false })

  const openRename = (oldPath) => setRenameState({ open: true, oldPath, newPath: oldPath, overwriteChecked: false })

  const doRename = () => {
    const { oldPath, newPath, overwriteChecked } = renameState
    if (!newPath || newPath === oldPath) { setRenameState({ open: false, oldPath: '', newPath: '', overwriteChecked: false }); return }
    setProjects(prev => {
      const before = JSON.parse(JSON.stringify(prev))
      const copy = { ...prev }
      const files = { ...copy[activeProjectId].files }
      const exists = !!files[newPath]
      // If exists, require that overwriteChecked is true (modal ensures this)
      if (exists && !overwriteChecked) {
        // shouldn't happen because button is disabled, but guard anyway
        return prev
      }
      files[newPath] = files[oldPath]
      delete files[oldPath]
      copy[activeProjectId] = { ...copy[activeProjectId], files }
      addToast(`Renamed ${oldPath} → ${newPath}`, { undo: () => setProjects(before) })
      return copy
    })
    setRenameState({ open: false, oldPath: '', newPath: '', overwriteChecked: false })
  }

  return (
    <div className="file-explorer">
      <div className="fe-header">
        <strong>Files</strong>
        <div>
          <button onClick={openAdd}>+ New</button>
        </div>
      </div>
      <ul>
        {files.map(f => (
          <li key={f} className={project.activeFile === f ? 'active' : ''}>
            <button className="file-btn" onClick={() => {
              setActiveProjectId(activeProjectId)
              // store active file in project
              setProjects(prev => ({ ...prev, [activeProjectId]: { ...prev[activeProjectId], activeFile: f } }))
            }}>{f}</button>
            <div>
              <button onClick={() => openRename(f)}>rename</button>
              <button className="del" onClick={() => {
                const before = JSON.parse(JSON.stringify(projects))
                deleteFile(activeProjectId, f)
                addToast(`Deleted ${f}`, { undo: () => setProjects(before) })
              }}>x</button>
            </div>
          </li>
        ))}
      </ul>
      <Modal open={renameState.open} title={`Rename ${renameState.oldPath}`} onClose={() => setRenameState({ open:false, oldPath:'', newPath:'', overwriteChecked:false })}>
        <div>
          <label>New path</label>
          <input value={renameState.newPath} onChange={e => setRenameState(s => ({ ...s, newPath: e.target.value, overwriteChecked: false }))} style={{width:'100%', marginTop:8}} />
          {(() => {
            const exists = !!project.files[renameState.newPath]
            const isSame = renameState.newPath === renameState.oldPath
            if (exists && !isSame) {
              return (
                <div style={{marginTop:8}}>
                  <label style={{display:'flex', alignItems:'center', gap:8}}>
                    <input type="checkbox" checked={renameState.overwriteChecked} onChange={e => setRenameState(s => ({ ...s, overwriteChecked: e.target.checked }))} />
                    <span>Overwrite existing file at <code>{renameState.newPath}</code></span>
                  </label>
                </div>
              )
            }
            return null
          })()}
          <div style={{marginTop:12, display:'flex', justifyContent:'flex-end', gap:8}}>
            <button onClick={() => setRenameState({ open:false, oldPath:'', newPath:'', overwriteChecked:false })}>Cancel</button>
            <button onClick={doRename} disabled={(!!project.files[renameState.newPath] && renameState.newPath !== renameState.oldPath && !renameState.overwriteChecked)}>Rename</button>
          </div>
        </div>
      </Modal>
      <Modal open={addState.open} title={`Add new file`} onClose={() => setAddState({ open:false, path:'', content:'', overwriteChecked:false })}>
        <div>
          <label>Path</label>
          <input value={addState.path} onChange={e => setAddState(s => ({ ...s, path: e.target.value, overwriteChecked:false }))} style={{width:'100%', marginTop:8}} />
          <label style={{marginTop:8}}>Initial content</label>
          <textarea value={addState.content} onChange={e => setAddState(s => ({ ...s, content: e.target.value }))} style={{width:'100%', height:120, marginTop:8}} />
          {(() => {
            const exists = !!project.files[addState.path]
            if (exists) return (
              <div style={{marginTop:8}}>
                <label style={{display:'flex', alignItems:'center', gap:8}}>
                  <input type="checkbox" checked={addState.overwriteChecked} onChange={e => setAddState(s => ({ ...s, overwriteChecked: e.target.checked }))} />
                  <span>Overwrite existing file at <code>{addState.path}</code></span>
                </label>
              </div>
            )
            return null
          })()}
          <div style={{marginTop:12, display:'flex', justifyContent:'flex-end', gap:8}}>
            <button onClick={() => setAddState({ open:false, path:'', content:'', overwriteChecked:false })}>Cancel</button>
            <button onClick={doAdd} disabled={(!!project.files[addState.path] && !addState.overwriteChecked)}>Create</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
