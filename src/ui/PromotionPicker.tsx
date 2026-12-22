export type PromotionPiece = 'q' | 'r' | 'b' | 'n'

const CHOICES: { piece: PromotionPiece; glyph: string; name: string }[] = [
  { piece: 'q', glyph: '♕', name: 'Menteri' },
  { piece: 'r', glyph: '♖', name: 'Benteng' },
  { piece: 'b', glyph: '♗', name: 'Gajah' },
  { piece: 'n', glyph: '♘', name: 'Kuda' },
]

/** Shown over the board when a pawn reaches the last rank. */
export function PromotionPicker({ onPick, onCancel }: { onPick(piece: PromotionPiece): void; onCancel(): void }) {
  return (
    <div
      className="promo"
      role="dialog"
      aria-modal="true"
      aria-label="Pion jadi bidak apa?"
      data-testid="promotion-picker"
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      <div className="box">
        <p className="ttl">Pion jadi bidak apa?</p>
        <div className="promo-row">
          {CHOICES.map((c, i) => (
            <button
              key={c.piece}
              type="button"
              className="btn promo-piece"
              aria-label={c.name}
              title={c.name}
              data-testid={`promo-${c.piece}`}
              autoFocus={i === 0}
              onClick={() => onPick(c.piece)}
            >
              {c.glyph}
            </button>
          ))}
        </div>
        <button type="button" className="btn" data-testid="promo-cancel" onClick={onCancel}>
          Batal
        </button>
      </div>
    </div>
  )
}
