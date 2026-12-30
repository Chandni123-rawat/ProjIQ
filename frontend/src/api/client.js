const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5005/api'

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    ...options,
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.success) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, payload?.error?.code || 'API_ERROR')
  }

  return payload.data
}

/**
 * Streams SSE events from POST /api/questions/stream using fetch + ReadableStream.
 * Handles partial chunks and event boundaries safely.
 */
export async function streamQuestionGeneration({
  projectId,
  category,
  signal,
  onProgress,
  onFinal,
}) {
  const response = await fetch(`${API_BASE_URL}/questions/stream`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId, category }),
    signal,
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, payload?.error?.code || 'STREAM_ERROR')
  }

  if (!response.body) {
    throw new ApiError('Streaming response body is unavailable.', 502, 'NO_STREAM_BODY')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const events = buffer.split('\n\n')
    buffer = events.pop() || ''

    for (const rawEvent of events) {
      if (!rawEvent.trim()) continue
      let eventType = 'message'
      const dataLines = []

      for (const line of rawEvent.split('\n')) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim()
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trim())
        }
      }

      if (dataLines.length === 0) continue
      const parsed = JSON.parse(dataLines.join('\n'))

      if (eventType === 'progress') {
        onProgress?.(parsed)
      } else if (eventType === 'final') {
        onFinal?.(parsed)
      } else if (eventType === 'error') {
        throw new ApiError(
          parsed.message || 'Streaming error occurred.',
          502,
          parsed.code || 'STREAM_ERROR'
        )
      }
    }
  }
}
