<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div id="app-wrapper">
    <nav class="app-nav">
      <RouterLink to="/" class="nav-brand">
        <span class="brand-icon">⚡</span>
        <span class="brand-name">Vue Logics</span>
        <span class="brand-sub">Apprendre Vue.js</span>
      </RouterLink>

      <div class="nav-links">
        <RouterLink to="/" class="nav-link">Exercices</RouterLink>
        <RouterLink to="/references" class="nav-link">Références</RouterLink>
      </div>
    </nav>

    <RouterView />
  </div>
</template>

<style scoped>
.app-nav {
  background: #1e293b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  height: 56px;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: inherit;
}

.brand-icon { font-size: 1.25rem; }

.brand-name {
  font-size: 1rem;
  font-weight: 800;
  color: #f1f5f9;
  letter-spacing: -0.02em;
}

.brand-sub {
  font-size: 0.7rem;
  color: #64748b;
  border-left: 1px solid #334155;
  padding-left: 0.5rem;
  margin-left: 0.25rem;
}

.nav-links { display: flex; gap: 0.25rem; }

.nav-link {
  color: #94a3b8;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.4rem 0.75rem;
  border-radius: 0.375rem;
  transition: all 0.15s;
}
.nav-link:hover { color: #f1f5f9; background: #334155; }
.nav-link.router-link-active { color: #f1f5f9; background: #334155; }
</style>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background: #f8fafc;
  color: #1e293b;
  line-height: 1.5;
}

#app-wrapper { min-height: 100vh; }
</style>
