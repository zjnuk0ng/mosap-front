<template>
  <div>
    <button class="ai-fab" type="button" @click="openPanel">
      AI
    </button>

    <aside v-if="visible" class="ai-panel">
      <header class="ai-panel__header">
        <div>
          <div class="ai-panel__title">AI Assistant</div>
          <div class="ai-panel__context">{{ contextLabel }}</div>
        </div>
        <button class="ai-panel__close" type="button" @click="visible = false">×</button>
      </header>

      <div class="ai-panel__messages">
        <div
          v-for="message in messages"
          :key="message.id"
          :class="['ai-message', `is-${message.role}`]"
        >
          <div class="ai-message__role">{{ message.role === 'user' ? 'You' : 'AI' }}</div>
          <div class="ai-message__content">{{ message.content }}</div>
        </div>
      </div>

      <form class="ai-panel__composer" @submit.prevent="send">
        <textarea
          v-model="draft"
          rows="3"
          placeholder="Ask about the report, SDKs, vulnerabilities, or overall gate status"
          :disabled="loading"
        />
        <button type="submit" :disabled="loading || !draft.trim()">
          {{ loading ? 'Thinking...' : 'Ask' }}
        </button>
      </form>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { streamAIChat } from '@/api/ai'

type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

const route = useRoute()
const visible = ref(false)
const loading = ref(false)
const draft = ref('')
const messages = ref<Message[]>([
  {
    id: 1,
    role: 'assistant',
    content: 'I can answer questions using the current report or the overall gate data.',
  },
])

const reportTaskId = computed(() => {
  if (route.name !== 'TaskReport') return ''
  return String(route.params.taskId || '')
})

const contextType = computed<'global' | 'report'>(() => reportTaskId.value ? 'report' : 'global')
const contextLabel = computed(() => reportTaskId.value ? `Linked report: ${reportTaskId.value}` : 'Global gate context')

watch(
  () => route.fullPath,
  () => {
    if (reportTaskId.value) {
      visible.value = true
    }
  },
  { immediate: true },
)

function openPanel() {
  visible.value = true
}

async function send() {
  const content = draft.value.trim()
  if (!content || loading.value) return

  const userMessage: Message = {
    id: Date.now(),
    role: 'user',
    content,
  }
  const aiMessage: Message = {
    id: Date.now() + 1,
    role: 'assistant',
    content: '',
  }

  messages.value.push(userMessage, aiMessage)
  draft.value = ''
  loading.value = true

  try {
    await streamAIChat(
      {
        message: content,
        contextType: contextType.value,
        taskId: reportTaskId.value || undefined,
      },
      chunk => {
        aiMessage.content += chunk
      },
    )
  } catch (error) {
    aiMessage.content += error instanceof Error ? error.message : 'AI request failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.ai-fab {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 80;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid #30363d;
  background: #238636;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.ai-panel {
  position: fixed;
  right: 20px;
  top: 84px;
  bottom: 20px;
  z-index: 90;
  width: min(420px, calc(100vw - 40px));
  display: flex;
  flex-direction: column;
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  box-shadow: 0 18px 48px rgba(1, 4, 9, 0.42);
  color: #c9d1d9;
  overflow: hidden;
}

.ai-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #30363d;
}

.ai-panel__title {
  color: #f0f6fc;
  font-weight: 700;
}

.ai-panel__context {
  margin-top: 4px;
  color: #8b949e;
  font-size: 12px;
  word-break: break-all;
}

.ai-panel__close {
  border: 0;
  background: transparent;
  color: #8b949e;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
}

.ai-panel__messages {
  flex: 1;
  overflow: auto;
  padding: 14px;
}

.ai-message {
  margin-bottom: 12px;
}

.ai-message__role {
  margin-bottom: 4px;
  color: #8b949e;
  font-size: 12px;
}

.ai-message__content {
  white-space: pre-wrap;
  line-height: 1.55;
  padding: 10px 12px;
  border: 1px solid #30363d;
  border-radius: 8px;
  background: #0d1117;
}

.ai-message.is-user .ai-message__content {
  border-color: rgba(88, 166, 255, 0.38);
}

.ai-panel__composer {
  padding: 12px;
  border-top: 1px solid #30363d;
}

.ai-panel__composer textarea {
  width: 100%;
  resize: none;
  border: 1px solid #30363d;
  border-radius: 8px;
  background: #0d1117;
  color: #c9d1d9;
  padding: 10px;
  box-sizing: border-box;
}

.ai-panel__composer button {
  width: 100%;
  height: 36px;
  margin-top: 10px;
  border: 0;
  border-radius: 8px;
  background: #238636;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.ai-panel__composer button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
