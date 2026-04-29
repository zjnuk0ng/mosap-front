<template>
  <span :class="['status-tag', normalizedType]">
    {{ displayText }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type StatusType =
  | 'PASS'
  | 'WARN'
  | 'BLOCK'
  | 'CREATED'
  | 'UPLOADED'
  | 'RUNNING'
  | 'FINISHED'
  | 'FAILED'
  | 'QUEUED'
  | 'PENDING'
  | 'SUCCESS'
  | 'TIMEOUT'
  | 'CANCELED'

const props = withDefaults(
  defineProps<{
    type: StatusType | string
    text?: string
  }>(),
  {
    text: '',
  },
)

const normalizedType = computed(() => {
  const value = String(props.type || '').toUpperCase()

  if (value === 'PASS' || value === 'FINISHED' || value === 'SUCCESS') return 'PASS'
  if (value === 'WARN' || value === 'RUNNING' || value === 'UPLOADED' || value === 'QUEUED' || value === 'PENDING') return 'WARN'
  if (value === 'BLOCK' || value === 'FAILED' || value === 'TIMEOUT' || value === 'CANCELED') return 'BLOCK'
  if (value === 'CREATED') return 'DEFAULT'

  return 'DEFAULT'
})

const displayText = computed(() => {
  if (props.text) return props.text
  return String(props.type || '').toUpperCase()
})
</script>

<style scoped>
.status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid transparent;
  letter-spacing: 0.2px;
}

.PASS {
  background: rgba(63, 185, 80, 0.12);
  color: #3fb950;
  border-color: rgba(63, 185, 80, 0.24);
}

.WARN {
  background: rgba(210, 153, 34, 0.12);
  color: #d29922;
  border-color: rgba(210, 153, 34, 0.24);
}

.BLOCK {
  background: rgba(248, 81, 73, 0.12);
  color: #f85149;
  border-color: rgba(248, 81, 73, 0.24);
}

.DEFAULT {
  background: rgba(139, 148, 158, 0.12);
  color: #8b949e;
  border-color: rgba(139, 148, 158, 0.24);
}
</style>
