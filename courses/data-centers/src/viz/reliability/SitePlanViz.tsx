import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Label, Rack } from './parts'

const ROOMS = {
  yard: { x: 12, y: 12, width: 336, height: 236 },
  'plant room': { x: 52, y: 40, width: 96, height: 108 },
  'data hall': { x: 148, y: 40, width: 160, height: 108 },
  dock: { x: 52, y: 148, width: 70, height: 56 },
  lobby: { x: 122, y: 148, width: 110, height: 56 },
  guards: { x: 232, y: 148, width: 76, height: 56 },
} as const

type Room = keyof typeof ROOMS

const PEOPLE = {
  driver: {
    label: 'driver',
    rooms: ['yard', 'dock'],
    racks: 'no',
    text: 'Drops boxes at the dock. The dock has no open door to the rest of the building.',
  },
  guest: {
    label: 'guest',
    rooms: ['yard', 'lobby', 'data hall'],
    racks: 'look only',
    text: 'Shows an ID, gets a badge for one day and walks with a member of staff the whole time.',
  },
  mechanic: {
    label: 'mechanic',
    rooms: ['yard', 'lobby', 'plant room'],
    racks: 'no',
    text: 'Repairs pumps and fans. The job never needs the data hall, so the badge does not open it.',
  },
  technician: {
    label: 'technician',
    rooms: ['yard', 'lobby', 'data hall'],
    racks: 'on the job list',
    text: 'Replaces broken servers. Can open the racks on today’s job list, and every door writes down the time.',
  },
} as const satisfies Record<string, { label: string; rooms: readonly Room[]; racks: string; text: string }>

type PersonId = keyof typeof PEOPLE

const OPTIONS = (Object.keys(PEOPLE) as PersonId[]).map((value) => ({ value, label: PEOPLE[value].label }))
const INSIDE = (Object.keys(ROOMS) as Room[]).filter((room) => room !== 'yard')

export function SitePlanViz() {
  const [person, setPerson] = useState<PersonId>('technician')
  const { rooms, racks, text } = PEOPLE[person]
  const open = (room: Room) => (rooms as readonly Room[]).includes(room)

  return (
    <Figure
      caption="A site seen from above. Green rooms open for this person and gray rooms stay shut. The site and its rules are an invented example of common practice."
      controls={
        <>
          <ControlLabel>Who is at the gate?</ControlLabel>
          <Segmented options={OPTIONS} value={person} onChange={setPerson} />
          <p style={{ margin: 0 }}>{text}</p>
          <Divider />
          <Readout label="rooms open" value={`${INSIDE.filter(open).length} of ${INSIDE.length}`} color={C.aqua} />
          <Readout label="racks" value={racks} color={C.violet} />
        </>
      }
    >
      <svg viewBox="0 0 360 272" role="img" aria-label={`A ${PEOPLE[person].label} can enter ${rooms.join(', ')}`}>
        <rect {...ROOMS.yard} fill={C.aqua} opacity={0.12} />
        <path d="M156 248H12V12H348V248H204" fill="none" stroke={C.ink} strokeWidth={2.5} strokeDasharray="3 5" />
        <Label x={20} y={30} anchor="start">
          fence and cameras
        </Label>
        {INSIDE.map((room) => (
          <g key={room}>
            <rect {...ROOMS[room]} fill="var(--surface)" />
            <rect {...ROOMS[room]} fill={open(room) ? C.aqua : C.muted} opacity={open(room) ? 0.35 : 0.18} stroke={C.ink} strokeWidth={2} />
            <Label
              x={room === 'data hall' ? 182 : ROOMS[room].x + ROOMS[room].width / 2}
              y={ROOMS[room].y + (room === 'data hall' ? 96 : ROOMS[room].height / 2 + 4)}
            >
              {room}
            </Label>
          </g>
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <Rack key={i} x={160 + i * 28} y={56} width={24} height={56} on={person === 'technician' && i === 2} />
        ))}
        <path
          d={person === 'driver' ? 'M180 262V226H87V206' : person === 'mechanic' ? 'M180 262V190H136V120' : 'M180 262V190H222V126'}
          fill="none"
          stroke={C.blue}
          strokeWidth={3}
          strokeDasharray="6 4"
        />
        <circle cx={180} cy={256} r={5} fill={C.blue} />
        <Label x={192} y={266} anchor="start">
          gate
        </Label>
      </svg>
    </Figure>
  )
}
