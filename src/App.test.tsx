import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'
afterEach(() => { cleanup(); window.history.pushState({}, '', '/') })
describe('application access', () => {
  it('shows the public homepage without signing in', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /find your next song to play/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /explore the collection/i })).toBeInTheDocument()
  })
  it('does not expose admin tools without authorization', () => {
    window.history.pushState({}, '', '/admin/import')
    render(<App />)
    expect(screen.getByRole('heading', { name: /admin access/i })).toBeInTheDocument()
    expect(screen.getByText(/no administrative operations can be performed/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /publish|import/i })).not.toBeInTheDocument()
  })
})
