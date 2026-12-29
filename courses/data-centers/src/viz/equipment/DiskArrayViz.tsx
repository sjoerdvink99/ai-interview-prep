import { useState } from 'react'
import { range } from '@core/lib/math'
import { SCHEMES, extraSpace, survives } from '../../lib/storage'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Disk } from './Disk'
import { Press } from './Press'

type SchemeId = keyof typeof SCHEMES

const OPTIONS: { value: SchemeId; label: string }[] = [
  { value: 'copies', label: '3 copies' },
  { value: 'small', label: '4 + 2' },
  { value: 'wide', label: '17 + 3' },
]
const COLUMNS: Record<SchemeId, number> = { copies: 3, small: 3, wide: 5 }
const AREA = 204

export function DiskArrayViz() {
  const [id, setId] = useState<SchemeId>('copies')
  const [dead, setDead] = useState<readonly number[]>([])
  const scheme = SCHEMES[id]
  const columns = COLUMNS[id]
  const rows = scheme.total / columns
  const alive = survives(scheme, dead.length)
  const kindOf = (disk: number) => (id === 'copies' ? 'copy' : disk < scheme.needed ? 'data' : 'parity')

  const choose = (next: SchemeId) => {
    setId(next)
    setDead([])
  }
  const toggle = (disk: number) => setDead(dead.includes(disk) ? dead.filter((d) => d !== disk) : [...dead, disk])

  return (
    <Figure
      caption="One file spread over several disks. Click a disk to kill it, and click it again to replace it. Violet disks hold the file itself and aqua disks hold parity."
      controls={
        <>
          <ControlLabel>How the file is stored</ControlLabel>
          <Segmented options={OPTIONS} value={id} onChange={choose} />
          <Divider />
          <Readout label="dead disks" value={`${dead.length} of ${scheme.total}`} color={C.rose} />
          <Readout label="can lose" value={scheme.total - scheme.needed} />
          <Readout label="extra space" value={`${Math.round(extraSpace(scheme) * 100)}%`} color={C.aqua} />
          <button className="button" disabled={dead.length === 0} onClick={() => setDead([])}>
            Repair all
          </button>
        </>
      }
    >
      <svg viewBox="0 0 360 240" aria-label={alive ? 'The file can still be read' : 'The file is lost'}>
        {range(scheme.total).map((disk) => {
          const x = (360 / columns) * ((disk % columns) + 0.5)
          const cell = AREA / rows
          const size = Math.min(cell - 20, 60)
          const y = cell * Math.floor(disk / columns) + (cell - size - 16) / 2
          const kind = kindOf(disk)
          return (
            <Press key={disk} label={`Disk ${disk + 1}, ${kind}`} pressed={dead.includes(disk)} onPress={() => toggle(disk)}>
              <rect x={x - 180 / columns} y={cell * Math.floor(disk / columns)} width={360 / columns} height={cell} fill="transparent" />
              <Disk x={x} y={y} width={size * 1.4} height={size} color={kind === 'parity' ? C.aqua : C.violet} dead={dead.includes(disk)} />
              <text className="viz-text" x={x} y={y + size + 14} textAnchor="middle">
                {dead.includes(disk) ? 'dead' : kind}
              </text>
            </Press>
          )
        })}
        <text x={180} y={230} fontSize={15} fontWeight={600} textAnchor="middle" fill={alive ? C.aqua : C.rose}>
          {alive ? 'The file can still be read' : 'The file is lost'}
        </text>
      </svg>
    </Figure>
  )
}
