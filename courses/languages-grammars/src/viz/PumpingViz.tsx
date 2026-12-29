import { useState } from 'react'
import { M } from '@core/ui/M'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'

const LANGS = {
  aⁿbⁿ: {
    test: (w: string) => /^a*b*$/.test(w) && w.split('a').length - 1 === w.split('b').length - 1,
    tex: '\\{a^n b^n \\mid n \\ge 0\\}',
  },
  'a*b*': { test: (w: string) => /^a*b*$/.test(w), tex: '\\{a^m b^n \\mid m, n \\ge 0\\}' },
}
type Key = keyof typeof LANGS

export function PumpingViz() {
  const [lang, setLang] = useState<Key>('aⁿbⁿ')
  const [p, setP] = useState(4)
  const [x, setX] = useState(1)
  const [y, setY] = useState(2)
  const [i, setI] = useState(2)
  const s = 'a'.repeat(p) + 'b'.repeat(p)
  const xs = s.slice(0, x)
  const ys = s.slice(x, x + y)
  const zs = s.slice(x + y)
  const pumped = xs + ys.repeat(i) + zs
  const valid = y >= 1 && x + y <= p
  const inL = LANGS[lang].test(pumped)
  const cells = [...s].map((c, k) => ({ c, part: k < x ? 'x' : k < x + y ? 'y' : 'z' }))
  return (
    <Figure
      caption="You are the adversary. Choose how to split s = xyz, subject to |xy| ≤ p and |y| ≥ 1. Then pump y. For aⁿbⁿ some i always breaks membership, whatever split you choose. For a*b* none does."
      controls={
        <>
          <Segmented options={Object.keys(LANGS) as Key[]} value={lang} onChange={setLang} />
          <M>{`L = ${LANGS[lang].tex}`}</M>
          <Slider
            label="p"
            value={p}
            onChange={(v) => (setP(v), setX(Math.min(x, v - 1)), setY(Math.max(1, Math.min(y, v - Math.min(x, v - 1)))))}
            min={1}
            max={7}
            step={1}
            digits={0}
          />
          <Slider
            label="|x|"
            value={x}
            onChange={(v) => (setX(v), setY(Math.max(1, Math.min(y, p - v))))}
            min={0}
            max={p - 1}
            step={1}
            digits={0}
            color="var(--nt)"
          />
          <Slider label="|y|" value={y} onChange={setY} min={1} max={Math.max(1, p - x)} step={1} digits={0} color="var(--active)" />
          <Slider label="i" value={i} onChange={setI} min={0} max={4} step={1} digits={0} color="var(--t)" />
          <Readout label="|xy| \le p" value={`${x + y} ≤ ${p} ${valid ? '✓' : '✗'}`} />
          <span className={`verdict ${inL ? 'ok' : 'bad'}`}>{inL ? 'xyⁱz ∈ L' : 'xyⁱz ∉ L: pumping fails'}</span>
        </>
      }
    >
      <div className="figure-stack">
        <div className="panel-title">s = aᵖbᵖ, split into x y z</div>
        <div className="tape">
          {cells.map((c, k) => (
            <span key={k} className={`pump-${c.part}`}>
              {c.c}
            </span>
          ))}
        </div>
        <div className="panel-title">x yⁱ z with i = {i}</div>
        <div className="tape">
          {[...xs].map((c, k) => (
            <span key={`x${k}`} className="pump-x">
              {c}
            </span>
          ))}
          {Array.from({ length: i }, (_, r) =>
            [...ys].map((c, k) => (
              <span key={`y${r}-${k}`} className="pump-y">
                {c}
              </span>
            )),
          )}
          {[...zs].map((c, k) => (
            <span key={`z${k}`} className="pump-z">
              {c}
            </span>
          ))}
        </div>
        <div className="legend">
          <span>
            <i style={{ background: 'var(--nt)' }} />x
          </span>
          <span>
            <i style={{ background: 'var(--active)' }} />y (pumped)
          </span>
          <span>
            <i style={{ background: 'var(--faint)' }} />z
          </span>
          <span className="mono">
            #a = {pumped.split('a').length - 1}, #b = {pumped.split('b').length - 1}
          </span>
        </div>
      </div>
    </Figure>
  )
}
