<script setup>
import { ref, watch } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 14,
  titre: 'Recherche avec Debounce & watch',
  niveau: 4,
  concepts: ['watch', 'watchEffect', 'debounce', 'async/await'],
}

const enonce = `
<p>Le <strong>debounce</strong> est une technique essentielle pour éviter de spammer une API pendant qu'un utilisateur tape. Plutôt que d'envoyer une requête à chaque frappe, on attend que l'utilisateur ait <em>arrêté de taper</em> pendant un délai (ici 500ms).</p>
<p>Tu vas construire une recherche d'utilisateurs GitHub :</p>
<ul>
  <li>🔍 <strong>Champ de recherche</strong> — minimum 3 caractères</li>
  <li>⏱️ <strong>Debounce 500ms</strong> — attend la pause de frappe avant d'appeler l'API</li>
  <li>👤 <strong>Cartes résultats</strong> — avatar, login, lien vers profil</li>
  <li>⚠️ <strong>Gestion du rate limit</strong> — affiche un avertissement si l'API retourne 403</li>
  <li>🚫 <strong>Résultats périmés ignorés</strong> — si une nouvelle recherche commence avant la fin de l'ancienne</li>
</ul>
<p>API : <code>https://api.github.com/search/users?q={query}</code></p>
`

const savoir = [
  {
    titre: 'Debounce avec watch() et setTimeout/clearTimeout',
    texte: `<p>Le debounce consiste à annuler le timer précédent à chaque frappe, et n'exécuter l'action qu'après le délai sans nouvelle frappe. <code>clearTimeout</code> est la clé.</p>`,
    code: `import { ref, watch } from 'vue'

const recherche = ref('')
let timer = null       // variable HORS du setup pour persister entre les appels

watch(recherche, (nouvelleValeur) => {
  clearTimeout(timer)  // annule le timer précédent à chaque frappe

  if (nouvelleValeur.length < 3) {
    resultats.value = []
    return
  }

  // Nouvelle requête planifiée 500ms après la dernière frappe
  timer = setTimeout(async () => {
    await fetchGitHub(nouvelleValeur)
  }, 500)
})`,
  },
  {
    titre: 'L\'API GitHub Search Users',
    texte: `<p>L'API GitHub est publique pour des recherches basiques (sans authentification). Elle retourne un objet avec <code>items</code> (le tableau de résultats) et <code>total_count</code>.</p>`,
    code: `// Endpoint
// GET https://api.github.com/search/users?q=torvalds

// Structure de réponse
{
  "total_count": 1,
  "items": [
    {
      "login": "torvalds",
      "id": 1024025,
      "avatar_url": "https://avatars.githubusercontent.com/u/...",
      "html_url": "https://github.com/torvalds",
      "type": "User",
      "score": 1.0
    }
  ]
}

// Dans Vue
const reponse = await fetch(
  'https://api.github.com/search/users?q=' + encodeURIComponent(query) + '&per_page=12'
)
if (reponse.status === 403) {
  // Rate limit atteint
}
const data = await reponse.json()
resultats.value = data.items`,
  },
  {
    titre: 'Éviter les résultats périmés (race condition)',
    texte: `<p>Si l'utilisateur tape vite, une ancienne requête lente peut arriver <em>après</em> une requête plus récente. Solution : garder en mémoire la dernière requête envoyée et ignorer les réponses obsolètes.</p>`,
    code: `let requeteEnCours = ''   // garde trace de la recherche active

async function fetchGitHub(query) {
  requeteEnCours = query    // marque cette requête comme la courante

  const reponse = await fetch(
    'https://api.github.com/search/users?q=' + query
  )
  const data = await reponse.json()

  // Vérifier que la recherche n'a pas changé pendant le fetch
  if (requeteEnCours !== query) {
    return  // résultat périmé, on l'ignore
  }

  resultats.value = data.items
}

// Alternative moderne : AbortController
const controller = new AbortController()
fetch(url, { signal: controller.signal })
// controller.abort() pour annuler la requête en cours`,
  },
  {
    titre: 'watchEffect() — alternative au watch avec debounce',
    texte: `<p><code>watchEffect</code> exécute automatiquement le callback quand les dépendances changent. Combiné à <code>onInvalidate</code> (Vue 3), il gère le cleanup du timer.</p>`,
    code: `import { watchEffect } from 'vue'

watchEffect((onInvalidate) => {
  if (recherche.value.length < 3) return

  const timer = setTimeout(() => {
    fetchGitHub(recherche.value)
  }, 500)

  // onInvalidate est appelé avant le prochain run
  // → annule le timer si la valeur change avant 500ms
  onInvalidate(() => {
    clearTimeout(timer)
  })
})`,
  },
]

const indices = [
  `<strong>Indice 1 — Le debounce :</strong> Déclare <code>let timer</code> en dehors du watch. Dans le callback du watch : <code>clearTimeout(timer)</code> d'abord, puis si <code>val.length >= 3</code>, <code>timer = setTimeout(() => fetchUtilisateurs(val), 500)</code>.`,
  `<strong>Indice 2 — L'API GitHub :</strong> <code>fetch('https://api.github.com/search/users?q=' + encodeURIComponent(query))</code> — si <code>reponse.status === 403</code>, c'est le rate limit. Sinon <code>data.items</code> contient le tableau de résultats.`,
  `<strong>Indice 3 — Race condition :</strong> Déclare <code>let rechercheActive = ''</code>. Au début de <code>fetchUtilisateurs(query)</code>, assigne <code>rechercheActive = query</code>. Après le fetch, vérifie <code>if (rechercheActive !== query) return</code> pour ignorer les résultats périmés.`,
]

// ─── État ─────────────────────────────────────────────────────────────────────

const recherche = ref('')
const resultats = ref([])
const chargement = ref(false)
const erreur = ref(null)
const rateLimitAtteint = ref(false)
const totalResultats = ref(0)
const derniereRecherche = ref('')

// Variables hors du setup (persistent entre les appels watch)
let timer = null
let rechercheActive = ''

// ─── Debounce watch ───────────────────────────────────────────────────────────

watch(recherche, (nouvelleValeur) => {
  clearTimeout(timer)
  erreur.value = null
  rateLimitAtteint.value = false

  if (nouvelleValeur.length === 0) {
    resultats.value = []
    totalResultats.value = 0
    chargement.value = false
    return
  }

  if (nouvelleValeur.length < 3) {
    resultats.value = []
    totalResultats.value = 0
    return
  }

  chargement.value = true
  timer = setTimeout(async () => {
    await fetchUtilisateurs(nouvelleValeur)
  }, 500)
})

// ─── Fetch avec gestion race condition ────────────────────────────────────────

async function fetchUtilisateurs(query) {
  rechercheActive = query
  chargement.value = true
  erreur.value = null

  try {
    const reponse = await fetch(
      `https://api.github.com/search/users?q=${encodeURIComponent(query)}&per_page=12`
    )

    if (rechercheActive !== query) return

    if (reponse.status === 403) {
      rateLimitAtteint.value = true
      chargement.value = false
      return
    }

    if (!reponse.ok) {
      throw new Error(`Erreur API : ${reponse.status}`)
    }

    const data = await reponse.json()

    if (rechercheActive !== query) return

    resultats.value = data.items || []
    totalResultats.value = data.total_count || 0
    derniereRecherche.value = query
  } catch (e) {
    if (rechercheActive === query) {
      erreur.value = e.message
    }
  } finally {
    if (rechercheActive === query) {
      chargement.value = false
    }
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function effacerRecherche() {
  recherche.value = ''
  resultats.value = []
  erreur.value = null
  rateLimitAtteint.value = false
  totalResultats.value = 0
  clearTimeout(timer)
  chargement.value = false
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="debounce-container">

      <!-- Explication visuelle du debounce -->
      <div class="debounce-explainer">
        <div class="de-step" :class="{ active: recherche.length > 0 }">
          ⌨️ Frappe
        </div>
        <div class="de-arrow">→</div>
        <div class="de-step" :class="{ active: recherche.length > 0 && !chargement }">
          ⏱️ 500ms pause
        </div>
        <div class="de-arrow">→</div>
        <div class="de-step" :class="{ active: chargement }">
          🌐 API GitHub
        </div>
        <div class="de-arrow">→</div>
        <div class="de-step" :class="{ active: resultats.length > 0 }">
          ✅ Résultats
        </div>
      </div>

      <!-- Barre de recherche -->
      <div class="search-bar">
        <div class="search-input-wrap">
          <span class="search-icon">🔍</span>
          <input
            v-model="recherche"
            type="text"
            class="search-input"
            placeholder="Recherche un utilisateur GitHub... (min. 3 caractères)"
            autocomplete="off"
          />
          <button v-if="recherche" class="search-clear" @click="effacerRecherche">✕</button>
        </div>

        <div class="search-meta">
          <span v-if="recherche.length > 0 && recherche.length < 3" class="meta-hint">
            ⚠️ {{ 3 - recherche.length }} caractère(s) de plus requis
          </span>
          <span v-else-if="chargement" class="meta-loading">
            ⏳ Recherche en cours...
          </span>
          <span v-else-if="totalResultats > 0" class="meta-count">
            {{ totalResultats.toLocaleString('fr-FR') }} résultats pour
            "<strong>{{ derniereRecherche }}</strong>"
          </span>
          <span v-else-if="recherche.length >= 3 && !chargement && resultats.length === 0 && !erreur && !rateLimitAtteint" class="meta-empty">
            Aucun résultat
          </span>
        </div>
      </div>

      <!-- Indicateur debounce (timer visuel) -->
      <div v-if="recherche.length >= 3 && chargement" class="timer-bar">
        <div class="timer-fill"></div>
      </div>

      <!-- Rate limit -->
      <div v-if="rateLimitAtteint" class="rate-limit-warning">
        <div class="rl-icon">⚠️</div>
        <div>
          <strong>Limite de requêtes GitHub atteinte</strong>
          <p>L'API GitHub limite les requêtes non authentifiées à 10/minute. Attends 1 minute et réessaie, ou connecte-toi avec un token GitHub.</p>
        </div>
      </div>

      <!-- Erreur -->
      <div v-else-if="erreur" class="error-banner">
        ❌ {{ erreur }}
      </div>

      <!-- État initial / invitation -->
      <div v-else-if="recherche.length === 0" class="initial-state">
        <div class="initial-icon">🐙</div>
        <h3>Recherche GitHub</h3>
        <p>Tape un nom d'utilisateur pour commencer. Exemples : <code>torvalds</code>, <code>vuejs</code>, <code>gaearon</code></p>
        <div class="debounce-note">
          <strong>💡 Debounce :</strong> L'API n'est appelée que 500ms après ta dernière frappe.
          Essaie de taper vite pour voir le comportement !
        </div>
      </div>

      <!-- Skeletons pendant chargement -->
      <div v-else-if="chargement && resultats.length === 0" class="results-grid">
        <div v-for="i in 8" :key="i" class="result-skeleton">
          <div class="sk-avatar"></div>
          <div class="sk-info">
            <div class="sk-line w60"></div>
            <div class="sk-line w40"></div>
          </div>
        </div>
      </div>

      <!-- Grille de résultats -->
      <div v-else-if="resultats.length > 0" class="results-grid">
        <a
          v-for="user in resultats"
          :key="user.id"
          :href="user.html_url"
          target="_blank"
          rel="noopener noreferrer"
          class="result-card"
        >
          <img :src="user.avatar_url" :alt="user.login" class="result-avatar" />
          <div class="result-info">
            <div class="result-login">{{ user.login }}</div>
            <div class="result-type">{{ user.type }}</div>
          </div>
          <span class="result-link">↗</span>
        </a>
      </div>

      <!-- Infos techniques -->
      <div class="tech-info">
        <div class="tech-item">
          <span class="tech-label">watch()</span>
          <span class="tech-desc">observe le champ de recherche</span>
        </div>
        <div class="tech-separator">→</div>
        <div class="tech-item">
          <span class="tech-label">clearTimeout + setTimeout</span>
          <span class="tech-desc">debounce 500ms</span>
        </div>
        <div class="tech-separator">→</div>
        <div class="tech-item">
          <span class="tech-label">rechercheActive</span>
          <span class="tech-desc">évite les race conditions</span>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.debounce-container {
  font-family: system-ui, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Explication debounce */
.debounce-explainer {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  flex-wrap: wrap;
  font-size: 0.8rem;
}
.de-step {
  padding: 5px 12px;
  border-radius: 20px;
  background: #e2e8f0;
  color: #94a3b8;
  font-weight: 600;
  transition: all 0.3s;
}
.de-step.active {
  background: #dbeafe;
  color: #1d4ed8;
}
.de-arrow {
  color: #94a3b8;
  font-size: 0.9rem;
}

/* Barre de recherche */
.search-bar {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.search-input-wrap {
  display: flex;
  align-items: center;
  gap: 0;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 14px;
  transition: border-color 0.2s;
}
.search-input-wrap:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
.search-icon {
  margin-right: 10px;
  font-size: 1.1rem;
  flex-shrink: 0;
}
.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 1rem;
  color: #1e293b;
  background: transparent;
}
.search-input::placeholder {
  color: #94a3b8;
}
.search-clear {
  background: #e2e8f0;
  border: none;
  color: #64748b;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.search-clear:hover {
  background: #cbd5e1;
}
.search-meta {
  min-height: 20px;
  font-size: 0.82rem;
  padding: 0 4px;
}
.meta-hint { color: #f59e0b; }
.meta-loading { color: #3b82f6; }
.meta-count { color: #475569; }
.meta-empty { color: #94a3b8; }

/* Barre de timer debounce */
.timer-bar {
  height: 3px;
  background: #e2e8f0;
  border-radius: 2px;
  overflow: hidden;
}
.timer-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  animation: timerProgress 0.5s linear;
}
@keyframes timerProgress {
  from { width: 0%; }
  to { width: 100%; }
}

/* Rate limit */
.rate-limit-warning {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 10px;
  padding: 14px 18px;
}
.rl-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}
.rate-limit-warning strong {
  display: block;
  color: #c2410c;
  margin-bottom: 4px;
}
.rate-limit-warning p {
  margin: 0;
  font-size: 0.85rem;
  color: #92400e;
}

/* Erreur */
.error-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 0.875rem;
}

/* État initial */
.initial-state {
  text-align: center;
  padding: 32px 16px;
}
.initial-icon {
  font-size: 3rem;
  margin-bottom: 12px;
}
.initial-state h3 {
  color: #1e293b;
  margin: 0 0 8px;
}
.initial-state p {
  color: #64748b;
  font-size: 0.875rem;
  margin: 0 0 16px;
}
.initial-state code {
  background: #f1f5f9;
  padding: 1px 6px;
  border-radius: 4px;
  color: #7c3aed;
}
.debounce-note {
  display: inline-block;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 0.82rem;
  color: #1d4ed8;
  max-width: 440px;
}

/* Grille résultats */
.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
}

/* Skeleton */
.result-skeleton {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.sk-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  flex-shrink: 0;
}
.sk-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sk-line {
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.sk-line.w60 { width: 60%; }
.sk-line.w40 { width: 40%; }
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* Cartes résultats */
.result-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  transition: all 0.2s;
}
.result-card:hover {
  border-color: #93c5fd;
  box-shadow: 0 3px 10px rgba(59, 130, 246, 0.15);
  transform: translateY(-2px);
}
.result-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
  background: #f1f5f9;
}
.result-info {
  flex: 1;
  min-width: 0;
}
.result-login {
  font-weight: 700;
  font-size: 0.9rem;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.result-type {
  font-size: 0.72rem;
  color: #94a3b8;
  margin-top: 2px;
}
.result-link {
  color: #94a3b8;
  font-size: 0.9rem;
  flex-shrink: 0;
}

/* Infos techniques */
.tech-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  flex-wrap: wrap;
  font-size: 0.75rem;
}
.tech-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.tech-label {
  font-family: monospace;
  color: #7c3aed;
  font-weight: 700;
}
.tech-desc {
  color: #64748b;
}
.tech-separator {
  color: #cbd5e1;
  font-size: 1rem;
}
</style>
