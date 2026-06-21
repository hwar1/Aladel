import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode
} from 'react'
import { Database, OfficeSettings } from '../types'
import { createSeed } from './seed'

type Collections = Omit<Database, 'settings' | 'users'>
type CollectionKey = keyof Collections
type Entity = { id: string }

interface DataContextValue {
  db: Database
  ready: boolean
  add: <K extends CollectionKey>(key: K, item: Omit<Collections[K][number], 'id'>) => string
  update: <K extends CollectionKey>(key: K, id: string, patch: Partial<Collections[K][number]>) => void
  remove: <K extends CollectionKey>(key: K, id: string) => void
  updateSettings: (patch: Partial<OfficeSettings>) => void
  backup: () => Promise<boolean>
  restore: () => Promise<boolean>
  resetData: () => void
  dbLocation: string
}

const DataContext = createContext<DataContextValue | null>(null)

const STORAGE_KEY = 'aladel-db'

function hasElectron(): boolean {
  return typeof window !== 'undefined' && !!window.api
}

function mergeWithSeed(parsed: Partial<Database>): Database {
  const seed = createSeed()
  return {
    ...seed,
    ...parsed,
    settings: { ...seed.settings, ...(parsed.settings ?? {}) },
    users: parsed.users ?? seed.users
  }
}

export function DataProvider({ children }: { children: ReactNode }): JSX.Element {
  const [db, setDb] = useState<Database>(() => createSeed())
  const [ready, setReady] = useState(false)
  const [dbLocation, setDbLocation] = useState('')
  const skipSave = useRef(true)

  useEffect(() => {
    let cancelled = false
    async function load(): Promise<void> {
      let raw: string | null = null
      if (hasElectron()) {
        raw = await window.api.loadDb()
        try {
          setDbLocation(await window.api.dbLocation())
        } catch {
          /* ignore */
        }
      } else {
        raw = localStorage.getItem(STORAGE_KEY)
        setDbLocation('التخزين المحلي للمتصفح')
      }
      if (cancelled) return
      if (raw) {
        try {
          setDb(mergeWithSeed(JSON.parse(raw)))
        } catch {
          setDb(createSeed())
        }
      } else {
        setDb(createSeed())
      }
      setReady(true)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    const data = JSON.stringify(db)
    if (hasElectron()) {
      window.api.saveDb(data)
    } else {
      localStorage.setItem(STORAGE_KEY, data)
    }
  }, [db, ready])

  const add = useCallback<DataContextValue['add']>((key, item) => {
    const id = `${String(key).slice(0, 3)}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`
    setDb((prev) => {
      const list = prev[key] as unknown as Entity[]
      return { ...prev, [key]: [{ ...(item as object), id }, ...list] }
    })
    return id
  }, [])

  const update = useCallback<DataContextValue['update']>((key, id, patch) => {
    setDb((prev) => {
      const list = prev[key] as unknown as Entity[]
      return {
        ...prev,
        [key]: list.map((it) => (it.id === id ? { ...it, ...patch } : it))
      }
    })
  }, [])

  const remove = useCallback<DataContextValue['remove']>((key, id) => {
    setDb((prev) => {
      const list = prev[key] as unknown as Entity[]
      return { ...prev, [key]: list.filter((it) => it.id !== id) }
    })
  }, [])

  const updateSettings = useCallback((patch: Partial<OfficeSettings>) => {
    setDb((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const backup = useCallback(async () => {
    const data = JSON.stringify(db, null, 2)
    if (hasElectron()) return window.api.backupDb(data)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `aladel-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    return true
  }, [db])

  const restore = useCallback(async () => {
    if (!hasElectron()) return false
    const raw = await window.api.restoreDb()
    if (!raw) return false
    try {
      setDb(mergeWithSeed(JSON.parse(raw)))
      return true
    } catch {
      return false
    }
  }, [])

  const resetData = useCallback(() => {
    setDb(createSeed())
  }, [])

  const value = useMemo<DataContextValue>(
    () => ({
      db,
      ready,
      add,
      update,
      remove,
      updateSettings,
      backup,
      restore,
      resetData,
      dbLocation
    }),
    [db, ready, add, update, remove, updateSettings, backup, restore, resetData, dbLocation]
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
