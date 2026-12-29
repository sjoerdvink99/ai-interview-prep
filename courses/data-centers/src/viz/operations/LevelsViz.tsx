import type { ReactNode } from 'react'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'In the factory',
    text: 'The maker runs the generator at full load before it ships. A fault found here is fixed by the people who built it.',
  },
  {
    title: 'On arrival',
    text: 'The team checks that the right machine came off the truck, with no damage and with the right papers.',
  },
  {
    title: 'Installed and switched on',
    text: 'Every cable, bolt and pipe is checked. Then the machine is switched on by itself for the first time.',
  },
  {
    title: 'One system at a time',
    text: 'The generator now has to carry a real load, made by a machine full of heaters. The cooling and the batteries get the same treatment.',
  },
  {
    title: 'The whole building',
    text: 'Everything runs together at full load. Then somebody cuts the grid on purpose, and the building has to save itself.',
  },
]

const GROUND = 176

function Generator({ x, y, running }: { x: number; y: number; running?: boolean }) {
  return (
    <g>
      <rect x={x} y={y - 40} width={78} height={40} rx={4} fill={C.amber} opacity={0.85} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={x + 10 + i * 9} x2={x + 10 + i * 9} y1={y - 31} y2={y - 11} stroke="var(--surface)" strokeWidth={3} />
      ))}
      <rect x={x + 54} y={y - 31} width={15} height={14} rx={2} fill="var(--surface)" />
      <path d={`M${x + 64} ${y - 40}v-14h8`} fill="none" stroke={C.muted} strokeWidth={5} />
      {running &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={x + 80 + i * 10} cy={y - 58 - i * 8} r={4 + i * 2} fill={C.muted} opacity={0.35 - i * 0.08} />
        ))}
    </g>
  )
}

function Heaters({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y - 48} width={50} height={48} rx={4} fill="var(--surface-2)" stroke={C.rose} strokeWidth={2} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x + 8} ${y - 38 + i * 13}q4 -6 8 0t8 0t8 0t8 0`} fill="none" stroke={C.rose} strokeWidth={2.5} />
      ))}
    </g>
  )
}

const Tick = ({ x, y }: { x: number; y: number }) => (
  <g>
    <circle cx={x} cy={y} r={10} fill={C.aqua} />
    <path d={`M${x - 5} ${y}l4 4 7 -8`} fill="none" stroke="var(--surface)" strokeWidth={2.5} />
  </g>
)

const SCENES: ReactNode[] = [
  <g key="factory">
    <path d={`M40 ${GROUND}V80l40 22V80l40 22V80l40 22V80l40 22v74Z`} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
    <Generator x={70} y={GROUND} running />
    <Heaters x={250} y={GROUND} />
    <path d={`M148 ${GROUND - 12}H250`} stroke={C.amber} strokeWidth={4} fill="none" />
    <text className="viz-text" x={275} y={GROUND - 58} textAnchor="middle">
      heaters
    </text>
  </g>,
  <g key="truck">
    <rect x={70} y={GROUND - 26} width={150} height={8} fill={C.muted} />
    <path d={`M222 ${GROUND - 18}V${GROUND - 66}h32l18 22v26Z`} fill={C.blue} opacity={0.8} />
    <path d={`M238 ${GROUND - 58}h14l12 16h-26Z`} fill="var(--surface)" />
    <Generator x={105} y={GROUND - 26} />
    {[95, 195, 250].map((x) => (
      <circle key={x} cx={x} cy={GROUND - 9} r={9} fill={C.ink} />
    ))}
    <g transform={`translate(296 ${GROUND - 80})`}>
      <rect width={34} height={44} rx={3} fill="var(--surface)" stroke={C.muted} strokeWidth={2} />
      {[10, 20, 30].map((y) => (
        <path key={y} d={`M6 ${y}l2 3 4 -6M16 ${y}h12`} fill="none" stroke={C.aqua} strokeWidth={2} />
      ))}
    </g>
  </g>,
  <g key="installed">
    <rect x={90} y={GROUND - 6} width={110} height={6} fill={C.muted} />
    <Generator x={106} y={GROUND - 6} running />
    <path d={`M184 ${GROUND - 18}H262`} stroke={C.amber} strokeWidth={4} />
    <rect x={262} y={GROUND - 62} width={34} height={62} rx={3} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
    <circle cx={279} cy={GROUND - 44} r={9} fill="var(--surface)" stroke={C.muted} strokeWidth={2} />
    <path d={`M279 ${GROUND - 44}l5 -5`} stroke={C.rose} strokeWidth={2} />
    <text className="viz-text" x={279} y={GROUND - 72} textAnchor="middle">
      switch panel
    </text>
  </g>,
  <g key="system">
    <Generator x={60} y={GROUND} running />
    <path d={`M138 ${GROUND - 12}H230`} stroke={C.amber} strokeWidth={7} />
    <Heaters x={230} y={GROUND} />
    <text className="viz-text" x={255} y={GROUND - 58} textAnchor="middle">
      full load
    </text>
    <text className="viz-text" x={184} y={GROUND - 22} textAnchor="middle">
      power
    </text>
  </g>,
  <g key="building">
    <path
      d="M20 176L31 74h8L50 176M28 100h14M24 134h22L22 158h26L24 134M46 134L50 176M22 158L46 134M12 100h46M16 86h38M12 100v6M58 100v6"
      fill="none"
      stroke={C.muted}
      strokeWidth={2}
    />
    <path d={`M58 ${GROUND - 60}h14M96 ${GROUND - 60}h36`} stroke={C.amber} strokeWidth={3} strokeDasharray="5 5" opacity={0.4} />
    <path d={`M74 ${GROUND - 70}l18 20m0 -20l-18 20`} stroke={C.rose} strokeWidth={4} />
    <rect x={132} y={GROUND - 92} width={136} height={92} rx={4} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
    <Heaters x={143} y={GROUND - 12} />
    <Heaters x={207} y={GROUND - 12} />
    <Generator x={276} y={GROUND} running />
    <text className="viz-text" x={200} y={GROUND - 72} textAnchor="middle">
      still running
    </text>
  </g>,
]

export function LevelsViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="One generator on its way through the five test levels. The numbers under the drawing are the levels already passed."
    >
      {(step) => (
        <svg viewBox="0 0 360 230" role="img" aria-label={STEPS[step].text}>
          <line x1={8} x2={352} y1={GROUND} y2={GROUND} stroke={C.muted} strokeWidth={1.5} />
          {SCENES[step]}
          {STEPS.map((s, i) => {
            const x = 60 + i * 60
            return (
              <g key={s.title}>
                {i <= step ? (
                  <Tick x={x} y={202} />
                ) : (
                  <circle cx={x} cy={202} r={9} fill="var(--surface-2)" stroke={C.faint} strokeWidth={2} />
                )}
                <text className="viz-text" x={x} y={227} textAnchor="middle">
                  {i + 1}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </Stepper>
  )
}
