export function Tape({ symbols, head, tone }: { symbols: string[]; head?: number; tone?: 'ok' | 'bad' }) {
  return (
    <div className={`tape ${tone ? `is-${tone}` : ''}`}>
      {symbols.map((s, i) => (
        <span key={i} className={`${head !== undefined && i < head ? 'read' : ''} ${i === head ? 'head' : ''}`}>
          {s}
        </span>
      ))}
      <span className={`tape-end ${head === symbols.length ? 'head' : ''}`}>⊣</span>
    </div>
  )
}
