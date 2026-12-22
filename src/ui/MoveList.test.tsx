import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MoveList } from './MoveList'

afterEach(cleanup)

const SANS = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']
const texts = (sel: string) => [...document.querySelectorAll(sel)].map((el) => el.textContent)

test('renders numbered pairs with figurines', () => {
  render(<MoveList sans={SANS} />)
  expect(texts('.pair')).toEqual(['1.e4e5', '2.♘f3♘c6', '3.♗b5'])
  expect(texts('[data-ply]')).toEqual(['e4', 'e5', '♘f3', '♘c6', '♗b5'])
})

test('marks only the current move', () => {
  render(<MoveList sans={SANS} current={2} />)
  const marked = document.querySelectorAll('[aria-current="true"]')
  expect(marked).toHaveLength(1)
  expect(marked[0].getAttribute('data-ply')).toBe('2')
})

test('calls onSelect with the ply that was pressed', () => {
  const onSelect = vi.fn()
  render(<MoveList sans={SANS} onSelect={onSelect} />)
  fireEvent.click(screen.getByText('♘c6'))
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(3)
})

test('shows a grade dot with the grade spelled out, only where a grade is given', () => {
  render(<MoveList sans={SANS} grades={['best', undefined, 'blunder']} />)
  const dots = [...document.querySelectorAll('[data-testid="grade-dot"]')]
  expect(dots.map((d) => d.getAttribute('data-grade'))).toEqual(['best', 'blunder'])
  expect(document.querySelector('[data-ply="2"]')!.textContent).toBe('♘f3 (Blunder)')
})

test('says so when there are no moves yet', () => {
  render(<MoveList sans={[]} />)
  expect(screen.getByTestId('move-list').textContent).toBe('Belum ada langkah.')
})
