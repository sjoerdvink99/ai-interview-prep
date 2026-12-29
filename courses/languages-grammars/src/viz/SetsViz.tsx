import { useId, useState } from 'react'
import { M } from '@core/ui/M'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'

const U = Array.from({ length: 12 }, (_, i) => i + 1)
const PRIMES = [2, 3, 5, 7, 11]

const SETS: Record<string, { test: (n: number) => boolean; tex: string }> = {
  even: { test: (n) => n % 2 === 0, tex: '\\{ n \\in U \\mid n \\text{ is even} \\}' },
  'greater than 6': { test: (n) => n > 6, tex: '\\{ n \\in U \\mid n > 6 \\}' },
  prime: { test: (n) => PRIMES.includes(n), tex: '\\{ n \\in U \\mid n \\text{ is prime} \\}' },
  'multiple of 3': { test: (n) => n % 3 === 0, tex: '\\{ n \\in U \\mid 3 \\text{ divides } n \\}' },
  'at most 4': { test: (n) => n <= 4, tex: '\\{ n \\in U \\mid n \\le 4 \\}' },
  'multiple of 6': { test: (n) => n % 6 === 0, tex: '\\{ 6, 12 \\}' },
  empty: { test: () => false, tex: '\\emptyset' },
}

const OPS = ['A ∪ B', 'A ∩ B', 'A \\ B', 'complement of A'] as const
type Op = (typeof OPS)[number]

const OP_TEX: Record<Op, [string, string]> = {
  'A ∪ B': ['A \\cup B = \\{ x \\mid x \\in A \\text{ or } x \\in B \\}', 'union: in A, or in B, or in both'],
  'A ∩ B': ['A \\cap B = \\{ x \\mid x \\in A \\text{ and } x \\in B \\}', 'intersection: in both at once'],
  'A \\ B': ['A \\setminus B = \\{ x \\mid x \\in A \\text{ and } x \\notin B \\}', 'difference: in A but not in B'],
  'complement of A': ['\\overline{A} = \\{ x \\in U \\mid x \\notin A \\}', 'complement: everything in U that is not in A'],
}

const REGIONS = { a: [118, 150], ab: [230, 150], b: [342, 150] } as const

export function SetsViz() {
  const id = useId().replace(/:/g, '')
  const [a, setA] = useState('even')
  const [b, setB] = useState('greater than 6')
  const [op, setOp] = useState<Op>('A ∩ B')
  const inA = SETS[a].test
  const inB = SETS[b].test
  const inR = (n: number) =>
    op === 'A ∪ B' ? inA(n) || inB(n) : op === 'A ∩ B' ? inA(n) && inB(n) : op === 'A \\ B' ? inA(n) && !inB(n) : !inA(n)
  const region = (n: number) => (inA(n) && inB(n) ? 'ab' : inA(n) ? 'a' : inB(n) ? 'b' : 'out')
  const groups: Record<string, number[]> = { a: [], ab: [], b: [], out: [] }
  U.forEach((n) => groups[region(n)].push(n))
  const place = (key: 'a' | 'ab' | 'b', i: number, count: number): [number, number] => {
    const cols = key === 'ab' ? 2 : 2
    const rows = Math.ceil(count / cols)
    const [cx, cy] = REGIONS[key]
    return [cx + ((i % cols) - (cols - 1) / 2) * 34, cy + (Math.floor(i / cols) - (rows - 1) / 2) * 32]
  }
  const subset = U.filter(inA).every(inB)
  const result = U.filter(inR)
  const shade = 'color-mix(in srgb, var(--ok) 26%, transparent)'
  return (
    <Figure
      caption="The universe U is the numbers 1 to 12. Choose two sets and an operation. Shaded regions and green numbers are in the result. The formula on the right says the same thing in set-builder notation."
      controls={
        <>
          <div>
            <span className="field-label">A</span>
            <select className="field" value={a} onChange={(e) => setA(e.target.value)}>
              {Object.keys(SETS).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="field-label">B</span>
            <select className="field" value={b} onChange={(e) => setB(e.target.value)}>
              {Object.keys(SETS).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <Segmented options={OPS.map((o) => ({ value: o, label: o.replace('\\', '∖') }))} value={op} onChange={setOp} />
          <Formula>{OP_TEX[op][0]}</Formula>
          <small className="muted">{OP_TEX[op][1]}</small>
          <Readout label="|A|" value={U.filter(inA).length} />
          <Readout label="A \subseteq B\,?" value={subset ? 'yes' : 'no'} />
          <Readout label="7 \in \text{result}\,?" value={inR(7) ? 'yes' : 'no'} />
        </>
      }
    >
      <div className="figure-stack">
        <svg viewBox="0 0 460 300" className="venn" style={{ maxWidth: 460 }}>
          <defs>
            <clipPath id={`${id}a`}>
              <circle cx={175} cy={150} r={105} />
            </clipPath>
            <mask id={`${id}notb`}>
              <rect width={460} height={300} fill="white" />
              <circle cx={285} cy={150} r={105} fill="black" />
            </mask>
            <mask id={`${id}nota`}>
              <rect width={460} height={300} fill="white" />
              <circle cx={175} cy={150} r={105} fill="black" />
            </mask>
          </defs>
          <rect
            x={1}
            y={1}
            width={458}
            height={298}
            rx={14}
            className="venn-u"
            fill={op === 'complement of A' ? shade : 'none'}
            mask={op === 'complement of A' ? `url(#${id}nota)` : undefined}
          />
          {op === 'complement of A' && <rect x={1} y={1} width={458} height={298} rx={14} className="venn-u" fill="none" />}
          {op === 'A ∪ B' && (
            <>
              <circle cx={175} cy={150} r={105} fill={shade} />
              <circle cx={285} cy={150} r={105} fill={shade} />
            </>
          )}
          {op === 'A ∩ B' && <circle cx={285} cy={150} r={105} fill={shade} clipPath={`url(#${id}a)`} />}
          {op === 'A \\ B' && <circle cx={175} cy={150} r={105} fill={shade} mask={`url(#${id}notb)`} />}
          <circle cx={175} cy={150} r={105} fill="none" stroke="var(--nt)" strokeWidth={2} />
          <circle cx={285} cy={150} r={105} fill="none" stroke="var(--t)" strokeWidth={2} />
          <text x={92} y={44} className="venn-label" fill="var(--nt)">
            A
          </text>
          <text x={360} y={44} className="venn-label" fill="var(--t)">
            B
          </text>
          <text x={14} y={24} className="viz-text">
            U
          </text>
          {(['a', 'ab', 'b'] as const).flatMap((key) =>
            groups[key].map((n, i) => {
              const [x, y] = place(key, i, groups[key].length)
              return (
                <text key={n} x={x} y={y + 5} textAnchor="middle" className={`venn-num ${inR(n) ? 'on' : ''}`}>
                  {n}
                </text>
              )
            }),
          )}
          {groups.out.map((n, i) => (
            <text key={n} x={30 + i * 34} y={284} textAnchor="middle" className={`venn-num ${inR(n) ? 'on' : ''}`}>
              {n}
            </text>
          ))}
        </svg>
        <div className="formula">
          <M>{`A = ${SETS[a].tex}, \\quad B = ${SETS[b].tex}`}</M>
        </div>
        <div className="formula">
          <M>{`\\text{result} = ${result.length ? `\\{${result.join(', ')}\\}` : '\\emptyset'}`}</M>
        </div>
      </div>
    </Figure>
  )
}
