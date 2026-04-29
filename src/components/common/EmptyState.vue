<template>
  <div class="empty-state">
    <div class="empty-state__icon-wrap">
      <slot name="icon">
        <el-icon class="empty-state__icon">
          <DocumentRemove />
        </el-icon>
      </slot>
    </div>

    <div class="empty-state__title">
      {{ title }}
    </div>

    <div v-if="description" class="empty-state__description">
      {{ description }}
    </div>

    <div v-if="$slots.default" class="empty-state__actions">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { DocumentRemove } from '@element-plus/icons-vue'

withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: '暂无数据',
    description: '',
  },
)
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  padding: 32px 20px;
  border: 1px dashed #30363d;
  border-radius: 12px;
  background: #161b22;
  text-align: center;
}

.empty-state__icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #0d1117;
  border: 1px solid #30363d;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state__icon {
  font-size: 24px;
  color: #8b949e;
}

.empty-state__title {
  margin-top: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #f0f6fc;
}

.empty-state__description {
  margin-top: 8px;
  max-width: 480px;
  font-size: 14px;
  line-height: 1.6;
  color: #8b949e;
}

.empty-state__actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
