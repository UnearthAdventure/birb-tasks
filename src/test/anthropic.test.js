import { describe, it, expect, vi, beforeEach } from 'vitest'
import { extractTasks } from '../lib/anthropic.js'

describe('extractTasks', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('returns task array on success', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        content: [{ text: '["Buy milk", "Call dentist", "Write report"]' }]
      })
    }
    fetch.mockResolvedValue(mockResponse)

    const tasks = await extractTasks('buy milk, call dentist, need to write report', 'test-key')
    expect(tasks).toEqual(['Buy milk', 'Call dentist', 'Write report'])
  })

  it('throws on API error', async () => {
    fetch.mockResolvedValue({ ok: false, status: 401 })
    await expect(extractTasks('dump', 'bad-key')).rejects.toThrow('API error: 401')
  })

  it('throws when no API key provided', async () => {
    await expect(extractTasks('dump', '')).rejects.toThrow('No API key')
  })

  it('handles malformed JSON from model gracefully', async () => {
    const mockResponse = {
      ok: true,
      json: async () => ({
        content: [{ text: 'not valid json' }]
      })
    }
    fetch.mockResolvedValue(mockResponse)
    await expect(extractTasks('dump', 'key')).rejects.toThrow('Could not parse')
  })
})
