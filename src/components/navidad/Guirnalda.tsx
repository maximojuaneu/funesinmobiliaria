// Guirnalda de luces bajo el menú. Solo decorativa: no recibe clics.
const LUCES = [
  { x: 24,  y: 9,  color: '#e9b949' },
  { x: 62,  y: 12, color: '#d64545' },
  { x: 100, y: 12, color: '#e9b949' },
  { x: 138, y: 9,  color: '#0a9a63' },
]

export default function Guirnalda() {
  return (
    <div aria-hidden="true" className="absolute left-0 right-0 top-20 -mt-px flex overflow-hidden pointer-events-none">
      {/* Tramos de 160 px repetidos: cubren hasta pantallas de 2560 px */}
      {Array.from({ length: 16 }, (_, tramo) => (
        <svg key={tramo} width="160" height="19" viewBox="0 0 160 19" className="flex-shrink-0">
          <path d="M0 1 Q80 19 160 1" fill="none" stroke="#5c7f6e" strokeWidth="1.2" />
          {LUCES.map((l, i) => (
            <circle
              key={l.x}
              cx={l.x} cy={l.y + 3} r="3.2" fill={l.color}
              className="luz-navidad"
              style={{ animationDelay: `${((tramo + i) % 4) * 0.6}s` }}
            />
          ))}
        </svg>
      ))}
    </div>
  )
}
