import React, { useContext, useMemo, useEffect, useCallback } from 'react'
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackPreview, useSandpack } from '@codesandbox/sandpack-react'
import { ProjectContext } from '../context/ProjectContext'
import debounce from '../utils/debounce'

function Inner({ activeFile, onChange }){
  const { sandpack } = useSandpack()

  useEffect(() => {
    if (!sandpack) return
    sandpack.openFile(activeFile)
  }, [sandpack, activeFile])

  useEffect(() => {
    if (!sandpack) return
    const unsub = sandpack.subscribe((msg) => {
      if (msg.type === 'UPDATE' && msg.caller === 'editor'){
        const { path, code } = msg.payload || {}
        if (path && code) onChange(path, code)
      }
    })
    return unsub
  }, [sandpack, onChange])

  return (
    <SandpackLayout>
      <div style={{flex:1}}>
        <SandpackCodeEditor showTabs wrapContent={true} />
      </div>
      <div style={{width:420}}>
        <SandpackPreview />
      </div>
    </SandpackLayout>
  )
}

export default function EditorPane(){
  const { projects, activeProjectId, updateFile } = useContext(ProjectContext)
  const project = projects[activeProjectId]
  if (!project) return <div className="editor">No project</div>

  const files = project.files
  const activeFile = project.activeFile || Object.keys(files)[0]

  const customSetup = useMemo(() => ({ files }), [files])

  const debouncedUpdate = useCallback(debounce((path, code) => {
    updateFile(activeProjectId, path, code)
  }, 300), [updateFile, activeProjectId])

  const handleChange = (path, code) => {
    debouncedUpdate(path, code)
  }

  return (
    <div className="editor-wrap">
      <SandpackProvider template="react" customSetup={customSetup} options={{ autorun: true }}>
        <Inner activeFile={activeFile} onChange={handleChange} />
      </SandpackProvider>
    </div>
  )
}
