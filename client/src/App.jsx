import React, { useContext, useEffect } from 'react'
import { ProjectProvider } from './context/ProjectContext'
import { AuthProvider } from './context/AuthContext'
import Topbar from './components/Topbar'
import FileExplorer from './components/FileExplorer'
import EditorPane from './components/EditorPane'
import { ToastsProvider } from './components/Toasts'
import { ProjectContext } from './context/ProjectContext'
import { useToasts } from './components/Toasts'

export default function App(){
  function Keybindings(){
    const { undo, redo, canUndo, canRedo, saveCurrentToStorage } = useContext(ProjectContext)
    const { addToast } = useToasts()
    useEffect(() => {
      const handler = (e) => {
        const mod = e.ctrlKey || e.metaKey
        if (!mod) return
        const el = document.activeElement
        const tag = el?.tagName?.toLowerCase()
        const isEditable = el?.isContentEditable || tag === 'input' || tag === 'textarea' || el?.getAttribute?.('role') === 'textbox'
        if (isEditable) return
        const key = (e.key || '').toLowerCase()
        if (key === 'z'){
          if (e.shiftKey){ if (canRedo) { e.preventDefault(); redo() } }
          else { if (canUndo) { e.preventDefault(); undo() } }
        } else if (key === 'y'){
          if (canRedo) { e.preventDefault(); redo() }
        }
      }
      window.addEventListener('keydown', handler)
      return () => window.removeEventListener('keydown', handler)
    }, [undo, redo, canUndo, canRedo])
    useEffect(() => {
      const handler = (e) => {
        const mod = e.ctrlKey || e.metaKey
        if (!mod) return
        const el = document.activeElement
        const tag = el?.tagName?.toLowerCase()
        const isEditable = el?.isContentEditable || tag === 'input' || tag === 'textarea' || el?.getAttribute?.('role') === 'textbox'
        if (isEditable) return
        const key = (e.key || '').toLowerCase()
        if (key === 'z'){
          if (e.shiftKey){ if (canRedo) { e.preventDefault(); redo(); addToast('Redone') } }
          else { if (canUndo) { e.preventDefault(); undo(); addToast('Undone') } }
        } else if (key === 'y'){
          if (canRedo) { e.preventDefault(); redo(); addToast('Redone') }
        } else if (key === 's'){
          e.preventDefault(); saveCurrentToStorage(); addToast('Saved')
        }
      }
      window.addEventListener('keydown', handler)
      return () => window.removeEventListener('keydown', handler)
    }, [undo, redo, canUndo, canRedo, saveCurrentToStorage, addToast])
    return null
  }

  return (
    <ProjectProvider>
      <AuthProvider>
        <ToastsProvider>
          <Keybindings />
          <div className="app-root">
            <Topbar />
            <div className="workspace">
              <FileExplorer />
              <EditorPane />
            </div>
          </div>
        </ToastsProvider>
      </AuthProvider>
    </ProjectProvider>
  )
}
