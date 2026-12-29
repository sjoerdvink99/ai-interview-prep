import { cheatsheetPath } from '../cheatsheet'
import { href } from '../router'
import './cheatsheet.css'

function SheetIcon({ size }: { size: number }) {
  return (
    <svg className="sheet-icon" width={size} height={size} viewBox="0 0 16 16" aria-hidden>
      <path
        d="M3.5 1.5h9v13h-9zM6 5h4M6 8h4M6 11h2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CheatsheetLink({ moduleId, size, active = false }: { moduleId: string; size: number; active?: boolean }) {
  return (
    <a href={href(cheatsheetPath(moduleId))} className={active ? 'active' : ''}>
      <SheetIcon size={size} />
      <span>Cheatsheet</span>
    </a>
  )
}
