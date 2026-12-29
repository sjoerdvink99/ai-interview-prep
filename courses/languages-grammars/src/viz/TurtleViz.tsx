import { useMemo, useState } from 'react'
import { parseEbnf } from '../lib/ebnf'
import { parseTurtle, runTurtle, turtleTree } from '../lib/turtle'
import { Figure, Segmented, Slider } from '@core/viz/Figure'
import { Railroad } from './Railroad'
import { TreeView } from './TreeView'

const PRESETS = {
  star: 'repeat 5 [ fd 120 rt 144 ]',
  flower: 'repeat 36 [\n  repeat 4 [ fd 50 rt 90 ]\n  rt 10\n]',
  procedures: 'define petal [ repeat 2 [ fd 60 rt 60 fd 60 rt 120 ] ]\ncolor t\nrepeat 6 [ petal rt 60 ]\ncolor ink\nfd 40',
  stairs: 'repeat 6 [ fd 20 rt 90 fd 20 lt 90 ]',
}
type Key = keyof typeof PRESETS

const GRAMMAR = parseEbnf(
  'command = ( "fd" | "bk" | "lt" | "rt" ) number | "penup" | "pendown" | "color" name | "repeat" number "[" { command } "]" | "define" name "[" { command } "]" | name ;',
)
const COLORS: Record<string, string> = { ink: 'var(--ink)', t: 'var(--t)', nt: 'var(--nt)', ok: 'var(--ok)', active: 'var(--active)' }

export function TurtleViz() {
  const [src, setSrc] = useState(PRESETS.flower)
  const [progress, setProgress] = useState(1)
  const res = useMemo(() => {
    try {
      const cmds = parseTurtle(src)
      return { cmds, ...runTurtle(cmds) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [src])
  const segs = 'segs' in res ? res.segs! : []
  const shown = segs.slice(0, Math.ceil(segs.length * progress))
  const xs = segs.flatMap((s) => [s.x1, s.x2]).concat(0)
  const ys = segs.flatMap((s) => [s.y1, s.y2]).concat(0)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const size = Math.max(x1 - x0, y1 - y0, 40) * 1.15
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const key = (Object.keys(PRESETS) as Key[]).find((k) => PRESETS[k] === src)
  return (
    <Figure
      caption="A complete DSL in about 80 lines: a grammar (railroad), a parser that builds an AST, and an interpreter that walks the AST to draw. Note that repeat stays a single node in the tree. Unrolling it is the interpreter's job."
      controls={
        <>
          <Segmented
            options={Object.keys(PRESETS) as Key[]}
            value={key ?? ('' as Key)}
            onChange={(k) => (setSrc(PRESETS[k]), setProgress(1))}
          />
          <textarea className="field" rows={6} value={src} onChange={(e) => setSrc(e.target.value)} />
          {'error' in res && <div className="error-text">{res.error}</div>}
          <Slider label="\text{draw}" value={progress} onChange={setProgress} min={0} max={1} step={0.01} digits={2} />
          <small className="muted">{segs.length} segments</small>
        </>
      }
    >
      <div className="figure-stack">
        <Railroad name={GRAMMAR[0].name} body={GRAMMAR[0].body} />
        <div className="split">
          <svg className="turtle-canvas" viewBox={`${cx - size / 2} ${cy - size / 2} ${size} ${size}`}>
            {shown.map((s, i) => (
              <line
                key={i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={COLORS[s.color] ?? s.color}
                strokeWidth={size / 220}
                strokeLinecap="round"
              />
            ))}
          </svg>
          {'cmds' in res && res.cmds && <TreeView tree={turtleTree(res.cmds)} levelGap={44} />}
        </div>
      </div>
    </Figure>
  )
}
