export const FULL_LOAD_KW = 2000
export const GENERATOR_KW = 1000
export const GENERATORS = 3
export const START_SECONDS = 10
export const BATTERY_SECONDS = 120
export const ROOM_C = 24
export const TOO_HOT_C = 40
const WARMING_C_PER_MINUTE = 4
const COOLDOWN_C_PER_MINUTE = 2

export const FAULTS = {
  none: 'nothing',
  one: '1 generator',
  two: '2 generators',
  switch: 'transfer switch',
  pumps: 'pump wiring',
} as const

export type Fault = keyof typeof FAULTS

export function pullThePlug(loadKW: number, fault: Fault, seconds: number) {
  const running = GENERATORS - (fault === 'one' ? 1 : fault === 'two' ? 2 : 0)
  const canCarry = fault !== 'switch' && running * GENERATOR_KW >= loadKW
  const started = seconds >= START_SECONDS
  const onGenerators = started && canCarry
  const batteryKJ = FULL_LOAD_KW * BATTERY_SECONDS
  const emptyAt = loadKW > 0 ? batteryKJ / loadKW : Infinity
  const onBattery = canCarry ? Math.min(seconds, START_SECONDS) : seconds
  const battery = Math.max(0, 1 - onBattery / emptyAt)
  const dark = seconds > 0 && battery === 0
  const heat = loadKW / FULL_LOAD_KW
  const cooled = canCarry && fault !== 'pumps'
  const warming = Math.min(cooled ? Math.min(seconds, START_SECONDS) : seconds, canCarry ? Infinity : emptyAt)
  const recovering = cooled ? Math.max(0, seconds - START_SECONDS) : 0
  const peak = (warming / 60) * WARMING_C_PER_MINUTE * heat
  const room = ROOM_C + Math.max(0, peak - (recovering / 60) * COOLDOWN_C_PER_MINUTE)
  return { running, started, onGenerators, battery, dark, room, tooHot: room >= TOO_HOT_C, pumpsOn: onGenerators && fault !== 'pumps' }
}

export const DAYS = 90
export const WEAR_STARTS = 60

const noise = (day: number) => {
  const x = Math.sin((day + 1) * 12.9898) * 43758.5453
  return (x - Math.floor(x)) * 2 - 1
}

export const vibration = Array.from({ length: DAYS + 1 }, (_, day) => {
  const wear = day > WEAR_STARTS ? 0.35 * (Math.exp((day - WEAR_STARTS) / 9.5) - 1) : 0
  return 2 + noise(day) * 0.8 + wear
})

export function watchFan(limit: number) {
  const falseAlarms = vibration.filter((value, day) => day <= WEAR_STARTS && value > limit).length
  const first = vibration.findIndex((value, day) => day > WEAR_STARTS && value > limit)
  return { falseAlarms, firstDay: first === -1 ? null : first, warningDays: first === -1 ? 0 : DAYS - first }
}

export interface Alarm {
  id: string
  second: number
  text: string
  causedBy: string | null
  why: string
}

export const ROOT_ALARM = 'pump'

export const ALARMS: Alarm[] = [
  {
    id: 'rack14',
    second: 0,
    text: 'Rack 14 air intake too warm',
    causedBy: 'air5',
    why: 'It came first, but only because its sensor is fast. Something made the air warm.',
  },
  { id: 'rack15', second: 4, text: 'Rack 15 air intake too warm', causedBy: 'air5', why: 'The same problem, one rack further on.' },
  {
    id: 'rack22',
    second: 6,
    text: 'Rack 22 air intake too warm',
    causedBy: 'air6',
    why: 'The same problem in another row. So the cause is not inside one rack.',
  },
  {
    id: 'door',
    second: 12,
    text: 'Door of hall 3 open',
    causedBy: null,
    why: 'A colleague walked in to look. It has nothing to do with the heat.',
  },
  {
    id: 'air5',
    second: 15,
    text: 'Air handler 5 blows warm air',
    causedBy: 'flow',
    why: 'Closer. The fan still runs, but the water that should cool the air is not arriving.',
  },
  {
    id: 'air6',
    second: 18,
    text: 'Air handler 6 blows warm air',
    causedBy: 'flow',
    why: 'Two air handlers fail together. They share one thing, the cold water.',
  },
  {
    id: 'fans',
    second: 21,
    text: 'Server fans at full speed',
    causedBy: 'rack14',
    why: 'The servers react to warm air. This is a result.',
  },
  { id: 'flow', second: 27, text: 'Cold water flow low', causedBy: 'pump', why: 'Very close. Ask what makes the water move.' },
  {
    id: 'pump',
    second: 30,
    text: 'Cold water pump 2 stopped',
    causedBy: null,
    why: 'Yes. No pump means no cold water, then warm air, then hot racks. Start the spare pump and the rest clears by itself.',
  },
  {
    id: 'battery',
    second: 41,
    text: 'Weekly battery test finished',
    causedBy: null,
    why: 'This is a message. Nobody has to act, so it should not be an alarm.',
  },
  {
    id: 'slow',
    second: 44,
    text: 'Server 14-07 slowed itself down',
    causedBy: 'rack14',
    why: 'The chip protects itself from the heat. This is a result.',
  },
]

export function alarmDepth(id: string): number {
  const alarm = ALARMS.find((entry) => entry.id === id)
  return alarm?.causedBy ? alarmDepth(alarm.causedBy) + 1 : 0
}

const inTree = (id: string): string[] => [id, ...ALARMS.filter((alarm) => alarm.causedBy === id).flatMap((alarm) => inTree(alarm.id))]

export const alarmsByCause = [
  ...inTree(ROOT_ALARM),
  ...ALARMS.filter((alarm) => alarm.causedBy === null && alarm.id !== ROOT_ALARM).map((alarm) => alarm.id),
].map((id) => ALARMS.find((alarm) => alarm.id === id)!)

export const HOURS_PER_WEEK = 168

export const staffNeeded = (perShift: number, weekHours: number, leaveShare: number) =>
  (perShift * HOURS_PER_WEEK) / (weekHours * (1 - leaveShare))

export const PLANS = { wait: 'wait for failure', calendar: 'by calendar', condition: 'by condition' } as const

export type Plan = keyof typeof PLANS

export const MONTHS = 48
const FAN_LIVES = [
  [13, 26, 19, 31, 22],
  [22, 17, 28, 15, 24],
  [30, 21, 14, 27, 18],
  [18, 33, 25, 12, 29],
]
const WARNING_MONTHS = 1

export interface FanPart {
  start: number
  end: number
  broke: boolean
  usedShare: number
}

export function serviceFans(plan: Plan, everyMonths: number) {
  const lanes = FAN_LIVES.map((lives) => {
    const parts: FanPart[] = []
    let start = 0
    for (let i = 0; start < MONTHS; i++) {
      const life = lives[i % lives.length]
      const planned = plan === 'calendar' ? everyMonths : plan === 'condition' ? life - WARNING_MONTHS : Infinity
      const lasts = Math.min(life, planned)
      const end = Math.min(MONTHS, start + lasts)
      const finished = start + lasts <= MONTHS
      parts.push({ start, end, broke: finished && life <= planned, usedShare: finished ? lasts / life : 1 })
      start += lasts
    }
    return parts
  })
  const done = lanes.flatMap((parts) => parts.filter((part) => part.end < MONTHS || part.broke))
  return {
    lanes,
    breakdowns: done.filter((part) => part.broke).length,
    replaced: done.length,
    usedShare: done.reduce((sum, part) => sum + part.usedShare, 0) / (done.length || 1),
  }
}

export const HALL = { space: 200, power: 3000, cooling: 2700, ports: 4000 }

export type Resource = keyof typeof HALL

export const RACKS = {
  ordinary: { space: 1, power: 8, cooling: 8, ports: 24 },
  ai: { space: 2, power: 120, cooling: 120, ports: 72 },
} satisfies Record<string, Record<Resource, number>>

export function fillHall(ordinary: number, ai: number) {
  const share = Object.fromEntries(
    (Object.keys(HALL) as Resource[]).map((key) => [key, (ordinary * RACKS.ordinary[key] + ai * RACKS.ai[key]) / HALL[key]]),
  ) as Record<Resource, number>
  const fullest = (Object.keys(share) as Resource[]).reduce((a, b) => (share[b] > share[a] ? b : a))
  return { share, fullest, fits: share[fullest] <= 1, unusedKW: HALL.power * (1 - share.power) }
}

export const CAPACITY_KW = 3000
export const USED_KW = 1800

export function orderDate(growthKW: number, leadMonths: number) {
  const fullIn = (CAPACITY_KW - USED_KW) / growthKW
  const orderIn = fullIn - leadMonths
  return { fullIn, orderIn, late: orderIn < 0, shortKW: Math.max(0, -orderIn) * growthKW }
}
