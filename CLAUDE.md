# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev          # Start dev server (Vite HMR)
npm run build        # Production build
npm run preview      # Preview production build

# Code quality
npm run lint         # Run oxlint + eslint (both auto-fix)
npm run format       # Format src/ with Prettier
```

No test framework is currently configured.

## Project Purpose

Vue.js learning platform — 20 progressive exercises for students who know JavaScript basics.
Each exercise has: French instructions (énoncé), a mini-doc (à savoir), progressive hints, and starter code with TODOs.

## Architecture

Vue 3 + Vite, Composition API (`<script setup>`), Pinia, Vue Router 5.

**Entry:** `index.html` → `src/main.js` → `App.vue` (nav) → `RouterView`

**Routes:**
- `/` → `HomeView.vue` — exercise catalog grouped by level
- `/references` → `ReferencesView.vue` — Vue.js concept reference
- `/exercices/01-compteur` … `/exercices/20-facturation` — the 20 exercises (lazy-loaded)

**Exercise files:** `src/views/exercises/Ex01Compteur.vue` … `Ex20Facturation.vue`
Each is self-contained: meta + énoncé + savoir + indices arrays at top, then student TODO code, then the pre-built interactive template.

**Shared component:** `src/components/ExerciseLayout.vue` — renders the split-panel layout (dark instructions sidebar + white exercise area) used by every exercise. Props: `meta`, `enonce`, `savoir`, `indices`.

**Data files:**
- `src/data/exercises.js` — metadata for all 20 exercises (used by HomeView)
- `src/data/referencesData.js` — reference section content (imported by ReferencesView to avoid `</script>` inside `.vue` files confusing the SFC parser)

**State:** `src/stores/panier.js` — skeleton Pinia store for exercise 09 (student completes it).

**Path alias:** `@` → `src/`

## Critical SFC Constraint

**Never put `</script>`, `</template>`, or `</style>` inside string literals or comments within `.vue` files** — the Vue SFC parser's tokenizer finds these even inside JS strings/comments and terminates the block early. Move data with such strings to a `.js` file (see `referencesData.js`).

## Code Style

- No semicolons, single quotes, 100-char line width (Prettier)
- Scoped styles in `.vue` components
- Linting: Oxlint first, then ESLint with Vue plugin — both auto-fix on `npm run lint`
