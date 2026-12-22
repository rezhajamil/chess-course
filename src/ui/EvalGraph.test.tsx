import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EvalGraph } from './EvalGraph'

afterEach(cleanup)

const points = [50, 55, 40, 70, 20] // 4 moves → 5 positions

describe('EvalGraph', () => {
  it('draws one point per position, a dot per mark, the cursor, and the caption', () => {
    const { container } = render(
      <EvalGraph points={points} current={2} marks={[{ index: 4, grade: 'blunder' }]} onSelect={() => {}} />,
    )
    const line = container.querySelector('polyline')!.getAttribute('points')!.split(' ')
    expect(line).toHaveLength(5)
    expect(line[0]).toBe('0.0,30.0') // 50% sits on the middle line
    expect(Number(line[3].split(',')[1])).toBeLessThan(30) // 70% for White is above the middle
    expect(container.querySelectorAll('circle')).toHaveLength(1)
    expect(container.querySelector('circle')!.getAttribute('class')).toBe('g-blunder')
    expect(container.querySelector('line.cursor')!.getAttribute('x1')).toBe('150')
    expect(screen.getByTestId('eval-graph').textContent).toContain('Siapa yang unggul sepanjang permainan (atas = Putih)')
  })

  it('click selects the nearest position', () => {
    const onSelect = vi.fn()
    const { container } = render(<EvalGraph points={points} current={0} marks={[]} onSelect={onSelect} />)
    const svg = container.querySelector('svg')!
    svg.getBoundingClientRect = () => ({ left: 10, width: 400 }) as DOMRect
    fireEvent.click(svg, { clientX: 10 + 290 }) // 72% across → index 2.9 → 3
    expect(onSelect).toHaveBeenLastCalledWith(3)
    fireEvent.click(svg, { clientX: 9999 }) // beyond the right edge → last position
    expect(onSelect).toHaveBeenLastCalledWith(4)
  })
})
