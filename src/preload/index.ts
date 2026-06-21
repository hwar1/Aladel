import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  loadDb: (): Promise<string | null> => ipcRenderer.invoke('db:load'),
  saveDb: (data: string): Promise<boolean> => ipcRenderer.invoke('db:save', data),
  dbLocation: (): Promise<string> => ipcRenderer.invoke('db:location'),
  backupDb: (data: string): Promise<boolean> => ipcRenderer.invoke('db:backup', data),
  restoreDb: (): Promise<string | null> => ipcRenderer.invoke('db:restore')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  const w = window as unknown as { electron: typeof electronAPI; api: typeof api }
  w.electron = electronAPI
  w.api = api
}

export type DevinApi = typeof api
