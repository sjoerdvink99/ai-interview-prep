import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flattenCatalog, type Catalog } from '../catalog'
import { connectProgress } from '../progressStore'
import { ProgressNotice } from './ProgressNotice'

export async function mount(catalog: Catalog, app: ReactNode) {
  await connectProgress(flattenCatalog(catalog))
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {app}
      <ProgressNotice />
    </StrictMode>,
  )
}
