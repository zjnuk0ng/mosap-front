<template>
  <div class="page-header">
    <div class="page-header__left">
      <div class="page-header__title-row">
        <h1 class="page-header__title">{{ title }}</h1>
        <slot name="title-extra" />
      </div>

      <p v-if="description" class="page-header__description">
        {{ description }}
      </p>

      <div v-if="$slots.meta" class="page-header__meta">
        <slot name="meta" />
      </div>
    </div>

    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 0 0 16px;
  border-bottom: 1px solid #21262d;
  margin-bottom: 20px;
}

.page-header__left {
  min-width: 0;
  flex: 1;
}

.page-header__title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.page-header__title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  color: #f0f6fc;
}

.page-header__description {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: #8b949e;
  max-width: 760px;
}

.page-header__meta {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  color: #8b949e;
  font-size: 13px;
}

.page-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
</style>