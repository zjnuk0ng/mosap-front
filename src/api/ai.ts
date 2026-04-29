export interface AIChatRequest {
  message: string
  contextType: 'global' | 'report'
  taskId?: string
}

export async function streamAIChat(
  data: AIChatRequest,
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
) {
  const token = localStorage.getItem('ANDROID_GATE_TOKEN') || ''
  const response = await fetch('/api/v1/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
    signal,
  })

  if (!response.ok || !response.body) {
    throw new Error(`AI request failed: ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const events = buffer.split('\n\n')
    buffer = events.pop() || ''

    for (const event of events) {
      const lines = event.split('\n')
      const dataLines = lines
        .filter(line => line.startsWith('data:'))
        .map(line => line.replace(/^data:\s?/, ''))

      const chunk = dataLines.join('\n')
      if (!chunk || chunk === '[DONE]') continue
      onDelta(chunk)
    }
  }
}
