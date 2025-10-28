import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

const ToastsContext = createContext()

export function ToastsProvider({ children }){
  const [toasts, setToasts] = useState([])
  const addToast = useCallback((message, { undo } = {}) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2,6)
    setToasts(t => [...t, { id, message, undo }])
    return id
  }, [])

  const removeToast = useCallback((id) => setToasts(t => t.filter(x => x.id !== id)), [])

  useEffect(() => {
    // auto-dismiss toasts after 6s
    const timers = toasts.map(t => {
      const timer = setTimeout(() => removeToast(t.id), 6000)
      return () => clearTimeout(timer)
    })
    return () => timers.forEach(fn => fn())
  }, [toasts, removeToast])

  return (
    <ToastsContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div style={{position:'fixed', right:16, bottom:16, zIndex:2000, display:'flex', flexDirection:'column', gap:8}}>
        {toasts.map(t => (
          <div key={t.id} style={{background:'#0b1220', color:'#e6eef8', padding:'8px 12px', borderRadius:8, boxShadow:'0 6px 18px rgba(0,0,0,0.4)', minWidth:240}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8}}>
              <div style={{flex:1}}>{t.message}</div>
              <div style={{display:'flex', gap:8, marginLeft:12}}>
                {t.undo && <button onClick={() => { t.undo(); removeToast(t.id) }} style={{background:'transparent', border:'1px solid rgba(255,255,255,0.06)', color:'#9fb0c8', padding:'4px 8px', borderRadius:6}}>Undo</button>}
                <button onClick={() => removeToast(t.id)} style={{background:'transparent', border:'none', color:'#9fb0c8'}}>×</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToastsContext.Provider>
  )
}

export function useToasts(){
  return useContext(ToastsContext)
}
