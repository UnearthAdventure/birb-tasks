const SYSTEM_PROMPT = `You are a task extractor. The user will give you a brain dump of thoughts, notes, and things they need to do. Extract a clean, concise list of actionable tasks. Return ONLY a JSON array of strings, each string being one task. No explanations, no markdown, just the JSON array.`

/**
 * Call the Anthropic API to extract tasks from a brain dump.
 * @param {string} text - raw brain dump
 * @param {string} apiKey - VITE_ANTHROPIC_API_KEY value
 * @returns {Promise<string[]>} array of task strings
 */
export async function extractTasks(text, apiKey) {
  if (!apiKey) throw new Error('No API key provided')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: text }],
    }),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const data = await response.json()
  const raw = data.content?.[0]?.text ?? ''

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) throw new Error('Not an array')
    return parsed.filter(t => typeof t === 'string' && t.trim())
  } catch {
    throw new Error('Could not parse task list from model response')
  }
}
