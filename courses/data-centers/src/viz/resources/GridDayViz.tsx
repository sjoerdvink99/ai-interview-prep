import { GRID_CAPACITY_GW, gridDemandGW } from '../../lib/resources'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const DATA_CENTER_GW = 2.5

const MOMENTS = [
  { clock: '3 am', hour: 3, site: 0, lit: 1 },
  { clock: '8 am', hour: 8, site: 0, lit: 5 },
  { clock: '6 pm', hour: 18, site: 0, lit: 12 },
  { clock: '6 pm', hour: 18, site: DATA_CENTER_GW, lit: 12 },
]

const STEPS = [
  { title: 'Night', text: 'Most people sleep. The region uses 12.5 GW and more than a third of the capacity is idle.' },
  { title: 'Morning', text: 'Showers, kettles and offices switch on. Demand climbs above 15 GW, and there is still room.' },
  { title: 'The peak', text: 'People come home on a hot day and turn on the air conditioning. Demand reaches 19 GW. Only 2 GW is left.' },
  {
    title: 'The peak with a new data center',
    text: 'The site wants 2.5 GW at the same hour. That is 0.5 GW more than the region has. The other hours of the day were never the problem.',
  },
]

const x = (gw: number) => 12 + gw * 14.6

export function GridDayViz() {
  return (
    <Stepper steps={STEPS} caption="An invented region on one hot day. The bar shows how much of its capacity is in use.">
      {(step) => {
        const { clock, hour, site, lit } = MOMENTS[step]
        const others = gridDemandGW(hour)
        const total = others + site
        return (
          <svg viewBox="0 0 360 226" role="img" aria-label={`${clock}, ${total.toFixed(1)} of ${GRID_CAPACITY_GW} gigawatts in use`}>
            <circle cx={328} cy={28} r={13} fill={step === 0 ? C.muted : C.amber} opacity={0.7} />
            <text className="viz-text" x={12} y={22} fontWeight={700}>
              {clock}
            </text>
            {[0, 1, 2, 3].map((house) => {
              const left = 14 + house * 56
              return (
                <g key={house}>
                  <path
                    d={`M${left} 72L${left + 22} 50L${left + 44} 72V112H${left}Z`}
                    fill="var(--surface-2)"
                    stroke={C.ink}
                    strokeWidth={1.8}
                    strokeLinejoin="round"
                  />
                  {[0, 1, 2].map((w) => (
                    <rect
                      key={w}
                      x={left + 6 + w * 12}
                      y={82}
                      width={8}
                      height={12}
                      fill={house + w * 4 < lit ? C.amber : 'var(--surface)'}
                      stroke={C.muted}
                    />
                  ))}
                </g>
              )
            })}
            <g opacity={site ? 1 : 0.2}>
              <rect x={246} y={62} width={104} height={50} rx={3} fill="var(--surface-2)" stroke={C.violet} strokeWidth={2} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={254 + i * 15.5} y={72} width={10} height={30} rx={1.5} fill={C.violet} opacity={0.6} />
              ))}
            </g>
            <line x1={4} x2={356} y1={112} y2={112} stroke={C.muted} />
            <rect x={x(0)} y={158} width={x(GRID_CAPACITY_GW) - x(0)} height={30} fill="var(--surface-2)" />
            <rect x={x(0)} y={158} width={x(others) - x(0)} height={30} fill={C.muted} opacity={0.6} />
            <rect x={x(others)} y={158} width={x(total) - x(others)} height={30} fill={C.violet} />
            {total > GRID_CAPACITY_GW && (
              <rect x={x(GRID_CAPACITY_GW)} y={152} width={x(total) - x(GRID_CAPACITY_GW)} height={42} fill={C.rose} />
            )}
            <path d={`M${x(GRID_CAPACITY_GW)} 146V200`} stroke={C.ink} strokeWidth={2.5} />
            <text className="viz-text" x={x(0)} y={148}>
              in use {total.toFixed(1)} GW
            </text>
            <text className="viz-text" x={x(GRID_CAPACITY_GW)} y={216} textAnchor="end">
              capacity {GRID_CAPACITY_GW} GW
            </text>
          </svg>
        )
      }}
    </Stepper>
  )
}
