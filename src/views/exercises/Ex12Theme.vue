<script setup>
import { ref, provide, inject, computed, watch } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 12,
  titre: 'Système de Thème avec provide/inject',
  niveau: 3,
  concepts: ['provide', 'inject', 'CSS variables', 'localStorage'],
}

const enonce = `
<p>Vue's <strong>provide / inject</strong> system allows a parent component to share reactive data with ALL its descendants, without passing props through each level. It's perfect for global settings like a theme.</p>
<p>Dans cet exercice, tu vas construire un système de thème clair/sombre complet :</p>
<ul>
  <li>Le composant parent <strong>provide</strong> le thème et la fonction de bascule à tous ses enfants</li>
  <li>Trois composants enfants utilisent <strong>inject</strong> pour récupérer le thème</li>
  <li>Les <strong>variables CSS</strong> (<code>--bg</code>, <code>--text</code>, <code>--surface</code>) changent dynamiquement</li>
  <li>Le thème est <strong>persisté</strong> dans <code>localStorage</code></li>
</ul>
<p>Les composants enfants simulés : <code>ThemeSwitcher</code> (bouton bascule), <code>ThemeNav</code> (barre de navigation), <code>ThemeCard</code> (carte de contenu).</p>
`

const savoir = [
  {
    titre: 'provide() — partager des données vers les descendants',
    texte: `<p><code>provide(clé, valeur)</code> rend une valeur disponible à tous les composants descendants. Pour que les enfants reçoivent les mises à jour, il faut passer un <code>ref</code> ou <code>computed</code> (pas une valeur primitive brute).</p>`,
    code: `// Composant parent (App.vue ou layout)
import { ref, provide } from 'vue'

const theme = ref('clair') // 'clair' | 'sombre'

function basculerTheme() {
  theme.value = theme.value === 'clair' ? 'sombre' : 'clair'
  localStorage.setItem('theme', theme.value)
}

// Fournir le ref ET la fonction aux descendants
provide('theme', theme)           // ref réactif
provide('basculerTheme', basculerTheme)`,
  },
  {
    titre: 'inject() — consommer les données dans les enfants',
    texte: `<p><code>inject(clé, défaut)</code> récupère ce qu'un ancêtre a fourni. Le deuxième argument est la valeur par défaut si aucun ancêtre ne fournit la clé. Comme on reçoit le <code>ref</code>, la réactivité est conservée.</p>`,
    code: `// Composant enfant (n'importe où dans l'arbre)
import { inject } from 'vue'

// Récupère le ref fourni par l'ancêtre
const theme = inject('theme', ref('clair'))
const basculerTheme = inject('basculerTheme', () => {})

// theme.value → 'clair' ou 'sombre'
// basculerTheme() → change le thème dans TOUS les composants`,
  },
  {
    titre: 'Variables CSS dynamiques avec JavaScript',
    texte: `<p>Les variables CSS (custom properties) peuvent être modifiées depuis JavaScript via <code>document.documentElement.style.setProperty()</code>. En les changeant sur <code>:root</code>, tous les éléments qui les utilisent se mettent à jour instantanément.</p>`,
    code: `// Définir les variables dans le CSS
/* :root ou un conteneur */
--bg: #ffffff;
--text: #1e293b;
--surface: #f8fafc;
--border: #e2e8f0;

// Changer depuis JavaScript (watch le thème)
watch(theme, (nouveau) => {
  const el = document.documentElement // ou ref vers le conteneur
  if (nouveau === 'sombre') {
    el.style.setProperty('--bg', '#0f172a')
    el.style.setProperty('--text', '#f1f5f9')
    el.style.setProperty('--surface', '#1e293b')
  } else {
    el.style.setProperty('--bg', '#ffffff')
    el.style.setProperty('--text', '#1e293b')
    el.style.setProperty('--surface', '#f8fafc')
  }
}, { immediate: true })`,
  },
  {
    titre: 'Persistance avec localStorage',
    texte: `<p>Pour conserver le choix de l'utilisateur entre les sessions, on lit le thème au démarrage depuis <code>localStorage</code> et on l'y écrit à chaque changement.</p>`,
    code: `// Lire le thème sauvegardé au démarrage
const themeSauvegarde = localStorage.getItem('theme') || 'clair'
const theme = ref(themeSauvegarde)

// Écrire dans localStorage quand le thème change
watch(theme, (nouveau) => {
  localStorage.setItem('theme', nouveau)
})

// Ou directement dans la fonction de bascule
function basculerTheme() {
  theme.value = theme.value === 'clair' ? 'sombre' : 'clair'
  localStorage.setItem('theme', theme.value)
}`,
  },
]

const indices = [
  `<strong>Étape 1 — provide :</strong> Déclare <code>const theme = ref(localStorage.getItem('theme') || 'clair')</code> puis <code>provide('theme', theme)</code> et <code>provide('basculerTheme', basculerTheme)</code>. Les composants enfants peuvent maintenant injecter ces valeurs.`,
  `<strong>Étape 2 — inject dans les enfants :</strong> Dans chaque composant enfant (ThemeSwitcher, ThemeNav, ThemeCard), ajoute <code>const theme = inject('theme')</code>. Utilise <code>theme.value === 'sombre'</code> pour conditionner les styles.`,
  `<strong>Étape 3 — CSS variables :</strong> Utilise <code>watch(theme, appliquerTheme, { immediate: true })</code> où <code>appliquerTheme</code> appelle <code>conteneur.value.style.setProperty('--bg', ...)</code> selon le thème actif.`,
]

// ─── Thème (provide) ──────────────────────────────────────────────────────────

const themeSauvegarde = localStorage.getItem('theme-ex12') || 'clair'
const theme = ref(themeSauvegarde)
const conteneur = ref(null)

const THEMES = {
  clair: {
    '--bg': '#ffffff',
    '--bg-secondary': '#f8fafc',
    '--surface': '#ffffff',
    '--surface-hover': '#f1f5f9',
    '--text': '#1e293b',
    '--text-muted': '#64748b',
    '--border': '#e2e8f0',
    '--primary': '#3b82f6',
    '--primary-text': '#ffffff',
    '--nav-bg': '#1e293b',
    '--nav-text': '#f1f5f9',
    '--shadow': 'rgba(0,0,0,0.08)',
  },
  sombre: {
    '--bg': '#0f172a',
    '--bg-secondary': '#1e293b',
    '--surface': '#1e293b',
    '--surface-hover': '#334155',
    '--text': '#f1f5f9',
    '--text-muted': '#94a3b8',
    '--border': '#334155',
    '--primary': '#60a5fa',
    '--primary-text': '#0f172a',
    '--nav-bg': '#020617',
    '--nav-text': '#f1f5f9',
    '--shadow': 'rgba(0,0,0,0.4)',
  },
}

function appliquerTheme(nom) {
  if (!conteneur.value) return
  const vars = THEMES[nom]
  Object.entries(vars).forEach(([prop, val]) => {
    conteneur.value.style.setProperty(prop, val)
  })
}

function basculerTheme() {
  theme.value = theme.value === 'clair' ? 'sombre' : 'clair'
  localStorage.setItem('theme-ex12', theme.value)
}

watch(theme, appliquerTheme, { immediate: false })

function initTheme() {
  if (conteneur.value) appliquerTheme(theme.value)
}

// provide vers tous les descendants
provide('theme', theme)
provide('basculerTheme', basculerTheme)

// ─── Composant ThemeSwitcher (inline) ─────────────────────────────────────────
const SwitcherTheme = {
  setup() {
    const theme = inject('theme')
    const basculerTheme = inject('basculerTheme')
    return { theme, basculerTheme }
  },
  template: `
    <button class="switcher-btn" @click="basculerTheme" :aria-label="'Passer en mode ' + (theme === 'clair' ? 'sombre' : 'clair')">
      <span class="switcher-icon">{{ theme === 'clair' ? '🌙' : '☀️' }}</span>
      <span class="switcher-label">Mode {{ theme === 'clair' ? 'Sombre' : 'Clair' }}</span>
      <span class="switcher-badge" :class="theme">{{ theme }}</span>
    </button>
  `,
}

// ─── Composant ThemeNav (inline) ─────────────────────────────────────────────
const NavTheme = {
  setup() {
    const theme = inject('theme')
    return { theme }
  },
  template: `
    <nav class="theme-nav">
      <div class="theme-nav-brand">⚡ MonSite</div>
      <div class="theme-nav-links">
        <a href="#" class="theme-nav-link active">Accueil</a>
        <a href="#" class="theme-nav-link">À propos</a>
        <a href="#" class="theme-nav-link">Contact</a>
      </div>
      <div class="theme-nav-badge">
        inject('theme') → <strong>{{ theme }}</strong>
      </div>
    </nav>
  `,
}

// ─── Composant ThemeCard (inline) ─────────────────────────────────────────────
const CarteTheme = {
  props: ['titre', 'auteur', 'date', 'tag'],
  setup() {
    const theme = inject('theme')
    return { theme }
  },
  template: `
    <article class="theme-card">
      <div class="theme-card-tag">{{ tag }}</div>
      <h3 class="theme-card-title">{{ titre }}</h3>
      <p class="theme-card-body">
        Ce composant utilise <code>inject('theme')</code> pour adapter son apparence.
        Thème actif : <strong>{{ theme }}</strong>.
      </p>
      <div class="theme-card-footer">
        <span class="theme-card-author">✍️ {{ auteur }}</span>
        <span class="theme-card-date">{{ date }}</span>
      </div>
    </article>
  `,
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <!-- Conteneur avec les variables CSS -->
    <div class="theme-root" ref="conteneur" @vue:mounted="initTheme">

      <!-- Panneau de contrôle -->
      <div class="control-panel">
        <div class="control-info">
          <span class="control-label">provide('theme', theme)</span>
          <span class="control-arrow">↓ fourni à tous les enfants</span>
        </div>
        <SwitcherTheme />
      </div>

      <!-- Indicateur de provide/inject -->
      <div class="provide-indicator">
        <div class="pi-parent">
          <span class="pi-badge provide">provide()</span>
          <span class="pi-component">ThemeExercice (parent)</span>
          <span class="pi-value">theme = "{{ theme }}"</span>
        </div>
        <div class="pi-arrow">↓ ↓ ↓</div>
        <div class="pi-children">
          <div class="pi-child">
            <span class="pi-badge inject">inject()</span>
            <span class="pi-component">ThemeNav</span>
          </div>
          <div class="pi-child">
            <span class="pi-badge inject">inject()</span>
            <span class="pi-component">ThemeCard ×2</span>
          </div>
          <div class="pi-child">
            <span class="pi-badge inject">inject()</span>
            <span class="pi-component">ThemeSwitcher</span>
          </div>
        </div>
      </div>

      <!-- NavTheme -->
      <NavTheme />

      <!-- Grille de cartes -->
      <div class="cards-grid">
        <CarteTheme
          titre="Introduction à Vue 3"
          auteur="Marie Dupont"
          date="15 mars 2026"
          tag="Vue.js"
        />
        <CarteTheme
          titre="Maîtriser provide/inject"
          auteur="Jean Martin"
          date="12 mars 2026"
          tag="Composition API"
        />
      </div>

      <!-- Palette de couleurs active -->
      <div class="palette-section">
        <h4 class="palette-title">Variables CSS actives (thème {{ theme }})</h4>
        <div class="palette-grid">
          <div class="palette-swatch" style="background: var(--bg)">
            <span>--bg</span>
          </div>
          <div class="palette-swatch" style="background: var(--surface); border: 1px solid var(--border)">
            <span>--surface</span>
          </div>
          <div class="palette-swatch" style="background: var(--primary)">
            <span>--primary</span>
          </div>
          <div class="palette-swatch" style="background: var(--text); color: var(--bg)">
            <span>--text</span>
          </div>
          <div class="palette-swatch" style="background: var(--bg-secondary); border: 1px solid var(--border)">
            <span>--bg-secondary</span>
          </div>
          <div class="palette-swatch" style="background: var(--nav-bg)">
            <span>--nav-bg</span>
          </div>
        </div>
      </div>

    </div>

  </ExerciseLayout>
</template>

<style scoped>
/* Variables CSS — valeurs initiales (thème clair) */
.theme-root {
  --bg: #ffffff;
  --bg-secondary: #f8fafc;
  --surface: #ffffff;
  --surface-hover: #f1f5f9;
  --text: #1e293b;
  --text-muted: #64748b;
  --border: #e2e8f0;
  --primary: #3b82f6;
  --primary-text: #ffffff;
  --nav-bg: #1e293b;
  --nav-text: #f1f5f9;
  --shadow: rgba(0,0,0,0.08);

  background: var(--bg);
  color: var(--text);
  border-radius: 12px;
  overflow: hidden;
  transition: background 0.3s, color 0.3s;
  font-family: system-ui, sans-serif;
}

/* Panneau de contrôle */
.control-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
  gap: 10px;
}
.control-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.control-label {
  font-family: monospace;
  font-size: 0.82rem;
  color: var(--primary);
  font-weight: 600;
}
.control-arrow {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Switcher button */
:deep(.switcher-btn) {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--primary);
  color: var(--primary-text);
  border: none;
  padding: 8px 16px;
  border-radius: 24px;
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 600;
  transition: all 0.3s;
  box-shadow: 0 2px 8px var(--shadow);
}
:deep(.switcher-btn:hover) {
  transform: scale(1.04);
}
:deep(.switcher-icon) {
  font-size: 1.1rem;
}
:deep(.switcher-badge) {
  background: rgba(255,255,255,0.25);
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.75rem;
}

/* Indicateur provide/inject */
.provide-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  font-size: 0.78rem;
  flex-wrap: wrap;
}
.pi-parent {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pi-children {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.pi-child {
  display: flex;
  align-items: center;
  gap: 6px;
}
.pi-arrow {
  color: var(--primary);
  font-size: 1rem;
  font-weight: 700;
}
.pi-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.75rem;
  font-weight: 700;
}
.pi-badge.provide {
  background: #dcfce7;
  color: #16a34a;
}
.pi-badge.inject {
  background: #dbeafe;
  color: #1d4ed8;
}
.pi-component {
  color: var(--text);
  font-weight: 600;
}
.pi-value {
  font-family: monospace;
  color: var(--primary);
  background: var(--surface-hover);
  padding: 2px 8px;
  border-radius: 4px;
}

/* ThemeNav */
:deep(.theme-nav) {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
  background: var(--nav-bg);
  color: var(--nav-text);
  transition: background 0.3s;
  flex-wrap: wrap;
}
:deep(.theme-nav-brand) {
  font-weight: 700;
  font-size: 1.1rem;
  margin-right: 8px;
}
:deep(.theme-nav-links) {
  display: flex;
  gap: 4px;
  flex: 1;
}
:deep(.theme-nav-link) {
  color: rgba(241,245,249,0.7);
  text-decoration: none;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 0.85rem;
  transition: background 0.2s;
}
:deep(.theme-nav-link:hover),
:deep(.theme-nav-link.active) {
  background: rgba(255,255,255,0.15);
  color: var(--nav-text);
}
:deep(.theme-nav-badge) {
  font-family: monospace;
  font-size: 0.75rem;
  opacity: 0.6;
  background: rgba(255,255,255,0.1);
  padding: 3px 10px;
  border-radius: 4px;
}

/* Grille de cartes */
.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  padding: 20px;
}

:deep(.theme-card) {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
  transition: background 0.3s, border-color 0.3s, box-shadow 0.2s;
  box-shadow: 0 2px 8px var(--shadow);
}
:deep(.theme-card:hover) {
  background: var(--surface-hover);
  box-shadow: 0 4px 16px var(--shadow);
}
:deep(.theme-card-tag) {
  display: inline-block;
  background: var(--primary);
  color: var(--primary-text);
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 0.72rem;
  font-weight: 700;
  margin-bottom: 10px;
}
:deep(.theme-card-title) {
  margin: 0 0 8px;
  font-size: 1rem;
  color: var(--text);
  font-weight: 700;
}
:deep(.theme-card-body) {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.5;
  margin: 0 0 14px;
}
:deep(.theme-card-body code) {
  background: var(--bg-secondary);
  color: var(--primary);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 0.82rem;
}
:deep(.theme-card-footer) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

/* Palette */
.palette-section {
  padding: 16px 20px 20px;
  border-top: 1px solid var(--border);
}
.palette-title {
  margin: 0 0 12px;
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 600;
}
.palette-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.palette-swatch {
  width: 90px;
  height: 56px;
  border-radius: 8px;
  display: flex;
  align-items: flex-end;
  padding: 4px 6px;
  box-shadow: 0 1px 4px var(--shadow);
  transition: background 0.3s;
}
.palette-swatch span {
  font-family: monospace;
  font-size: 0.65rem;
  color: var(--text);
  background: rgba(128,128,128,0.2);
  padding: 1px 4px;
  border-radius: 3px;
  backdrop-filter: blur(4px);
}
</style>
