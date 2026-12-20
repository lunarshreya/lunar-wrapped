import { createContext, useContext, type ReactNode } from 'react'
import type { EditState } from '../types'

interface EditContextValue {
  editMode: boolean
  edits: EditState
  setText: (id: string, value: string) => void
  setImage: (id: string, value: string) => void
  requestImage: (id: string) => void
}

const EditContext = createContext<EditContextValue | null>(null)

export function EditProvider({
  value,
  children,
}: {
  value: EditContextValue
  children: ReactNode
}) {
  return <EditContext.Provider value={value}>{children}</EditContext.Provider>
}

export function useEdit() {
  const ctx = useContext(EditContext)
  if (!ctx) {
    throw new Error('Edit context missing')
  }
  return ctx
}
