import { useState } from 'react'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { words } from './StringsViz'

const LANGS: Record<string, (w: string) => boolean> = {
  'starts with a': (w) => w[0] === 'a',
  'even length': (w) => w.length % 2 === 0,
  '{ab, ba}': (w) => w === 'ab' || w === 'ba',
  'a*': (w) => /^a*$/.test(w),
  'contains bb': (w) => w.includes('bb'),
  '{ε}': (w) => w === '',
  '∅': () => false,
}

const OPS = ['∪', '∩', '·', '*', '¬'] as const
type Op = (typeof OPS)[number]

const DEF: Record<Op, string> = {
  '∪': 'L_1 \\cup L_2 = \\{ w \\mid w \\in L_1 \\lor w \\in L_2 \\}',
  '∩': 'L_1 \\cap L_2 = \\{ w \\mid w \\in L_1 \\land w \\in L_2 \\}',
  '·': 'L_1 L_2 = \\{ xy \\mid x \\in L_1,\\ y \\in L_2 \\}',
  '*': 'L_1^{*} = \\{ w_1 w_2 \\cdots w_k \\mid k \\ge 0,\\ w_i \\in L_1 \\}',
  '¬': '\\overline{L_1} = \\Sigma^{*} \\setminus L_1',
}

function star(L: (w: string) => boolean) {
  const memo = new Map<string, boolean>()
  const go = (w: string): boolean => {
    if (w === '') return true
    if (memo.has(w)) return memo.get(w)!
    let ok = false
    for (let i = 1; i <= w.length && !ok; i++) ok = L(w.slice(0, i)) && go(w.slice(i))
    memo.set(w, ok)
    return ok
  }
  return go
}

export function LanguageOpsViz() {
  const [a, setA] = useState('starts with a')
  const [b, setB] = useState('even length')
  const [op, setOp] = useState<Op>('∪')
  const L1 = LANGS[a]
  const L2 = LANGS[b]
  const result: (w: string) => boolean =
    op === '∪'
      ? (w) => L1(w) || L2(w)
      : op === '∩'
        ? (w) => L1(w) && L2(w)
        : op === '·'
          ? (w) => [...Array(w.length + 1).keys()].some((i) => L1(w.slice(0, i)) && L2(w.slice(i)))
          : op === '*'
            ? star(L1)
            : (w) => !L1(w)
  const all = [0, 1, 2, 3, 4].map((k) => words(['a', 'b'], k))
  const count = all.flat().filter(result).length
  return (
    <Figure
      caption="Every string over {a, b} up to length 4. The blue dot means the string is in L₁ and the orange dot means it is in L₂. A filled cell means it is in the result."
      controls={
        <>
          <div>
            <span className="field-label">L₁</span>
            <select className="field" value={a} onChange={(e) => setA(e.target.value)}>
              {Object.keys(LANGS).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="field-label">L₂</span>
            <select
              className="field"
              value={b}
              onChange={(e) => setB(e.target.value)}
              disabled={op === '*' || op === '¬'}
              title={op === '*' || op === '¬' ? 'This operation uses only L₁' : undefined}
            >
              {Object.keys(LANGS).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
          <Segmented options={OPS} value={op} onChange={setOp} />
          <Formula>{DEF[op]}</Formula>
          <Readout label="|\,\text{result} \cap \Sigma^{\le 4}|" value={`${count} / 31`} />
        </>
      }
    >
      <div className="figure-stack">
        {all.map((list, k) => (
          <div key={k} className="token-chips">
            {list.map((w) => {
              const on = result(w)
              return (
                <span key={w} className="lang-cell" data-on={on}>
                  <span>{w || 'ε'}</span>
                  <span className="dots">
                    <i style={{ background: L1(w) ? 'var(--nt)' : 'transparent' }} />
                    <i style={{ background: L2(w) ? 'var(--t)' : 'transparent' }} />
                  </span>
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </Figure>
  )
}
