import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'fs'

function dbPath(): string {
  const dir = app.getPath('userData')
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  return join(dir, 'aladel-db.json')
}

export function loadDb(): string | null {
  const file = dbPath()
  if (!existsSync(file)) return null
  try {
    return readFileSync(file, 'utf-8')
  } catch {
    return null
  }
}

export function saveDb(data: string): boolean {
  try {
    writeFileSync(dbPath(), data, 'utf-8')
    return true
  } catch {
    return false
  }
}

export function backupDb(targetPath: string): boolean {
  const file = dbPath()
  if (!existsSync(file)) return false
  try {
    copyFileSync(file, targetPath)
    return true
  } catch {
    return false
  }
}

export function getDbLocation(): string {
  return dbPath()
}
