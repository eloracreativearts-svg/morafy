'use client'

import { createContext, useContext } from 'react'
import { resolveContent, type SiteContent } from './cms'

const ContentContext = createContext<SiteContent>(resolveContent(null))

export function ContentProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
