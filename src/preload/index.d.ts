import { ElectronAPI } from '@electron-toolkit/preload'

interface AladelApi {
  loadDb: () => Promise<string | null>
  saveDb: (data: string) => Promise<boolean>
  dbLocation: () => Promise<string>
  backupDb: (data: string) => Promise<boolean>
  restoreDb: () => Promise<string | null>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AladelApi
  }
}
