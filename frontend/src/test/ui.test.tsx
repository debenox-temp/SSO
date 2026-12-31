import { describe, expect, it, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppCard } from '@/components/apps/AppCard'
import { seedApplications } from '@/lib/seedData'
import { usePreferences } from '@/store/preferences'
const app = seedApplications[0]
describe('AppCard', () => {
  beforeEach(() => { usePreferences.setState({ favorites: [], recents: [], layout: 'grid' }) })
  it('renders only the app icon and name (no description or category)', () => {
    render(<AppCard app={app} />)
    expect(screen.getByText(app.name)).toBeInTheDocument()
    expect(screen.queryByText(app.description)).not.toBeInTheDocument()
  })
  it('toggles favorite state', async () => {
    const user = userEvent.setup(); render(<AppCard app={app} />)
    const star = screen.getByRole('button', { name: `Add ${app.name} to favorites` })
    expect(star).toHaveAttribute('aria-pressed', 'false')
    await user.click(star)
    expect(usePreferences.getState().favorites).toContain(app.id)
    expect(screen.getByRole('button', { name: `Remove ${app.name} from favorites` })).toHaveAttribute('aria-pressed', 'true')
  })
  it('records recents and opens external URL with noopener', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<AppCard app={app} />)
    await user.click(screen.getByRole('button', { name: `Launch ${app.name}` }))
    expect(openSpy).toHaveBeenCalledWith(app.url, '_blank', 'noopener,noreferrer')
    expect(usePreferences.getState().recents[0]?.appId).toBe(app.id)
    openSpy.mockRestore()
  })
  it('launches when the tile is activated with the keyboard', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<AppCard app={app} />)
    const tile = screen.getByRole('button', { name: `Launch ${app.name}` })
    tile.focus()
    await user.keyboard('{Enter}')
    expect(openSpy).toHaveBeenCalledWith(app.url, '_blank', 'noopener,noreferrer')
    openSpy.mockRestore()
  })
})
