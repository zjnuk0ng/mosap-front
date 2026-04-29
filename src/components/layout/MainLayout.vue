<template>
  <div class="main-layout">
    <Sidebar />

    <div class="main-layout__main">
      <Header />

      <main class="main-layout__content">
        <div class="main-layout__content-inner">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
</script>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
  background: #0d1117;
}

.main-layout__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.main-layout__content {
  flex: 1;
  background: #0d1117;
  overflow: auto;
}

.main-layout__content-inner {
  padding: 20px;
}
</style>