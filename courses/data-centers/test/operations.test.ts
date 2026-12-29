import { describe, expect, test } from 'bun:test'
import {
  alarmDepth,
  ALARMS,
  alarmsByCause,
  fillHall,
  orderDate,
  pullThePlug,
  ROOT_ALARM,
  serviceFans,
  staffNeeded,
  watchFan,
} from '../src/lib/operations'

describe('pulling the plug', () => {
  test('a healthy building moves to its generators and cools down again', () => {
    const state = pullThePlug(2000, 'none', 60)
    expect(state.onGenerators).toBe(true)
    expect(state.battery).toBeCloseTo(110 / 120)
    expect(state.room).toBe(24)
  })

  test('one lost generator is covered by the spare', () => {
    expect(pullThePlug(2000, 'one', 300)).toMatchObject({ dark: false, tooHot: false })
  })

  test('two lost generators only show at full load', () => {
    expect(pullThePlug(2000, 'two', 120).dark).toBe(true)
    expect(pullThePlug(1000, 'two', 300).dark).toBe(false)
  })

  test('bad pump wiring keeps the lights on and overheats the room', () => {
    expect(pullThePlug(2000, 'pumps', 120)).toMatchObject({ dark: false, tooHot: false })
    expect(pullThePlug(2000, 'pumps', 240)).toMatchObject({ dark: false, tooHot: true })
  })
})

test('a low fan limit warns early but cries wolf', () => {
  expect(watchFan(2).falseAlarms).toBe(27)
  expect(watchFan(3)).toEqual({ falseAlarms: 0, firstDay: 74, warningDays: 16 })
  expect(watchFan(6)).toEqual({ falseAlarms: 0, firstDay: 85, warningDays: 5 })
})

test('sorting by cause keeps every alarm and puts the pump first', () => {
  expect(alarmsByCause).toHaveLength(ALARMS.length)
  expect(alarmsByCause[0].id).toBe(ROOT_ALARM)
  expect(ALARMS.filter((alarm) => alarmDepth(alarm.id) > 0)).toHaveLength(8)
})

test('one seat takes about five people', () => {
  expect(staffNeeded(1, 40, 0)).toBeCloseTo(4.2)
  expect(Math.ceil(staffNeeded(1, 40, 0.15))).toBe(5)
  expect(Math.ceil(staffNeeded(3, 40, 0.15))).toBe(15)
})

test('fan plans trade breakdowns for swaps', () => {
  expect(serviceFans('wait', 0).breakdowns).toBe(6)
  expect(serviceFans('calendar', 12)).toMatchObject({ breakdowns: 1, replaced: 13 })
  expect(serviceFans('calendar', 6)).toMatchObject({ breakdowns: 0, replaced: 28 })
  expect(serviceFans('condition', 0)).toMatchObject({ breakdowns: 0, replaced: 6 })
})

test('the bottleneck depends on the racks', () => {
  expect(fillHall(166, 0)).toMatchObject({ fullest: 'ports', fits: true })
  expect(fillHall(167, 0).fits).toBe(false)
  expect(fillHall(0, 22)).toMatchObject({ fullest: 'cooling', fits: true })
  expect(fillHall(0, 22).unusedKW).toBeCloseTo(360)
  expect(fillHall(0, 23).fits).toBe(false)
})

test('the order leaves one delivery time before the hall is full', () => {
  expect(orderDate(100, 9)).toEqual({ fullIn: 12, orderIn: 3, late: false, shortKW: 0 })
  expect(orderDate(100, 18)).toMatchObject({ orderIn: -6, late: true, shortKW: 600 })
})
