const KEY = 'cipherstudio_v1'
export function saveProjectToStorage(payload){
  try { localStorage.setItem(KEY, JSON.stringify(payload)) } catch(e){ console.error(e) }
}
export function loadProjectFromStorage(){
  try { return JSON.parse(localStorage.getItem(KEY)) } catch(e){ return null }
}
