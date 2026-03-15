<script setup>
import { ref, onMounted } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 13,
  titre: 'Liste depuis une API avec fetch',
  niveau: 4,
  concepts: ['fetch', 'onMounted', 'loading/error states', 'ref'],
}

const enonce = `
<p>Les applications modernes chargent leurs données depuis des APIs. Vue 3 ne fournit pas de mécanisme de fetching intégré — on utilise l'API <code>fetch</code> native du navigateur combinée à <code>onMounted</code> et des <code>ref</code> pour gérer les états.</p>
<p>Tu vas construire une interface qui affiche des utilisateurs depuis <strong>JSONPlaceholder</strong> :</p>
<ul>
  <li>🔄 <strong>État de chargement</strong> avec animation skeleton pendant le fetch</li>
  <li>❌ <strong>État d'erreur</strong> avec bouton "Réessayer" en cas d'échec</li>
  <li>👤 <strong>Cartes utilisateurs</strong> : nom, email, téléphone, site web, entreprise</li>
  <li>📝 <strong>Détails au clic</strong> : fetch les articles de l'utilisateur sélectionné</li>
</ul>
<p>API utilisée : <code>https://jsonplaceholder.typicode.com/users</code></p>
`

const savoir = [
  {
    titre: 'Pattern complet fetch avec états loading/error/data',
    texte: `<p>La structure canonique pour un fetch dans Vue 3 : trois <code>ref</code> pour les trois états possibles + <code>try/catch/finally</code> pour la gestion d'erreurs.</p>`,
    code: `import { ref, onMounted } from 'vue'

// Les 3 états fondamentaux
const donnees = ref([])
const chargement = ref(false)
const erreur = ref(null)

async function fetchDonnees() {
  chargement.value = true
  erreur.value = null           // reset l'erreur précédente

  try {
    const reponse = await fetch('https://api.example.com/items')

    if (!reponse.ok) {
      throw new Error(\`Erreur HTTP : \${reponse.status}\`)
    }

    donnees.value = await reponse.json()
  } catch (e) {
    erreur.value = e.message    // affiche un message d'erreur
  } finally {
    chargement.value = false    // toujours exécuté, succès ou erreur
  }
}

// Charger au montage du composant
onMounted(fetchDonnees)`,
  },
  {
    titre: 'onMounted — exécuter du code après le rendu initial',
    texte: `<p><code>onMounted</code> est le bon endroit pour les appels API car le DOM est prêt et le composant est visible. Évite d'appeler fetch en top-level du <code>setup()</code> — ça peut causer des problèmes avec SSR.</p>`,
    code: `import { onMounted } from 'vue'

onMounted(async () => {
  // Le DOM est prêt ici
  await fetchUtilisateurs()
})

// Équivalent avec une fonction nommée
onMounted(fetchUtilisateurs)

// Pour SSR (Nuxt), préférer useAsyncData() ou useFetch()`,
  },
  {
    titre: 'Fetch de données liées (posts d\'un utilisateur)',
    texte: `<p>Quand l'utilisateur clique sur une carte, on fetch ses articles. On garde un <code>ref</code> pour l'utilisateur sélectionné et un autre pour ses données liées.</p>`,
    code: `const utilisateurSelectionne = ref(null)
const posts = ref([])
const chargementPosts = ref(false)

async function fetchPostsUtilisateur(utilisateur) {
  // Si on clique sur le même → désélectionner
  if (utilisateurSelectionne.value?.id === utilisateur.id) {
    utilisateurSelectionne.value = null
    posts.value = []
    return
  }

  utilisateurSelectionne.value = utilisateur
  chargementPosts.value = true
  posts.value = []

  try {
    const reponse = await fetch(
      \`https://jsonplaceholder.typicode.com/users/\${utilisateur.id}/posts\`
    )
    posts.value = await reponse.json()
  } catch (e) {
    posts.value = []
  } finally {
    chargementPosts.value = false
  }
}`,
  },
]

const indices = [
  `<strong>Indice 1 — Les 3 refs :</strong> Déclare <code>const utilisateurs = ref([])</code>, <code>const chargement = ref(false)</code>, <code>const erreur = ref(null)</code>. Ces trois états couvrent tous les cas possibles d'un fetch.`,
  `<strong>Indice 2 — fetchUtilisateurs() :</strong> Place <code>chargement.value = true</code> avant le try, <code>erreur.value = null</code> pour reset, <code>await fetch(...)</code> + <code>await reponse.json()</code> dans le try, set <code>erreur.value = e.message</code> dans le catch, et <code>chargement.value = false</code> dans le <strong>finally</strong>.`,
  `<strong>Indice 3 — Détails utilisateur :</strong> Crée une fonction séparée <code>async function selectionnerUtilisateur(user)</code> qui set <code>utilisateurSelectionne.value = user</code> et fetch <code>/users/{id}/posts</code>. Un clic sur la même carte la ferme.`,
]

// ─── État ─────────────────────────────────────────────────────────────────────

const utilisateurs = ref([])
const chargement = ref(false)
const erreur = ref(null)

const utilisateurSelectionne = ref(null)
const postsUtilisateur = ref([])
const chargementPosts = ref(false)

// ─── Fonctions ────────────────────────────────────────────────────────────────

async function fetchUtilisateurs() {
  chargement.value = true
  erreur.value = null

  try {
    const reponse = await fetch('https://jsonplaceholder.typicode.com/users')

    if (!reponse.ok) {
      throw new Error(`Erreur HTTP ${reponse.status} : ${reponse.statusText}`)
    }

    utilisateurs.value = await reponse.json()
  } catch (e) {
    erreur.value = e.message || 'Une erreur est survenue lors du chargement'
  } finally {
    chargement.value = false
  }
}

async function selectionnerUtilisateur(utilisateur) {
  if (utilisateurSelectionne.value?.id === utilisateur.id) {
    utilisateurSelectionne.value = null
    postsUtilisateur.value = []
    return
  }

  utilisateurSelectionne.value = utilisateur
  chargementPosts.value = true
  postsUtilisateur.value = []

  try {
    const reponse = await fetch(
      `https://jsonplaceholder.typicode.com/users/${utilisateur.id}/posts`
    )
    postsUtilisateur.value = await reponse.json()
  } catch (e) {
    postsUtilisateur.value = []
  } finally {
    chargementPosts.value = false
  }
}

function initiales(nom) {
  return nom
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

function couleurAvatar(id) {
  const couleurs = [
    '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#06b6d4', '#f97316', '#6366f1',
    '#84cc16', '#14b8a6',
  ]
  return couleurs[(id - 1) % couleurs.length]
}

// ─── Cycle de vie ─────────────────────────────────────────────────────────────

onMounted(fetchUtilisateurs)
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="api-container">

      <!-- En-tête avec infos fetch -->
      <div class="api-header">
        <div class="api-endpoint">
          <span class="method-badge">GET</span>
          <code>https://jsonplaceholder.typicode.com/users</code>
        </div>
        <div class="api-status">
          <span v-if="chargement" class="status-loading">⏳ Chargement...</span>
          <span v-else-if="erreur" class="status-error">❌ Erreur</span>
          <span v-else-if="utilisateurs.length" class="status-ok">
            ✅ {{ utilisateurs.length }} utilisateurs chargés
          </span>
        </div>
        <button
          class="btn-retry"
          @click="fetchUtilisateurs"
          :disabled="chargement"
        >
          🔄 {{ chargement ? 'Chargement...' : 'Actualiser' }}
        </button>
      </div>

      <!-- État : Chargement (squelettes) -->
      <div v-if="chargement" class="skeletons-grid">
        <div v-for="i in 6" :key="i" class="skeleton-card">
          <div class="skel-avatar"></div>
          <div class="skel-lines">
            <div class="skel-line wide"></div>
            <div class="skel-line medium"></div>
            <div class="skel-line short"></div>
            <div class="skel-line medium"></div>
          </div>
        </div>
      </div>

      <!-- État : Erreur -->
      <div v-else-if="erreur" class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Impossible de charger les données</h3>
        <p class="error-message">{{ erreur }}</p>
        <p class="error-hint">Vérifie ta connexion internet et réessaie.</p>
        <button class="btn-primary" @click="fetchUtilisateurs">
          🔄 Réessayer
        </button>
      </div>

      <!-- État : Données chargées -->
      <div v-else>
        <div class="users-grid">
          <div
            v-for="utilisateur in utilisateurs"
            :key="utilisateur.id"
            class="user-card"
            :class="{ selected: utilisateurSelectionne?.id === utilisateur.id }"
            @click="selectionnerUtilisateur(utilisateur)"
          >
            <div class="user-avatar" :style="{ background: couleurAvatar(utilisateur.id) }">
              {{ initiales(utilisateur.name) }}
            </div>
            <div class="user-info">
              <div class="user-name">{{ utilisateur.name }}</div>
              <div class="user-detail">
                <span class="detail-icon">📧</span>
                {{ utilisateur.email }}
              </div>
              <div class="user-detail">
                <span class="detail-icon">📱</span>
                {{ utilisateur.phone }}
              </div>
              <div class="user-detail">
                <span class="detail-icon">🌐</span>
                {{ utilisateur.website }}
              </div>
              <div class="user-company">
                🏢 {{ utilisateur.company.name }}
              </div>
            </div>
            <div class="user-expand">
              {{ utilisateurSelectionne?.id === utilisateur.id ? '▲' : '▼' }}
            </div>
          </div>
        </div>

        <!-- Panneau de détails -->
        <div v-if="utilisateurSelectionne" class="details-panel">
          <div class="details-header">
            <div
              class="details-avatar"
              :style="{ background: couleurAvatar(utilisateurSelectionne.id) }"
            >
              {{ initiales(utilisateurSelectionne.name) }}
            </div>
            <div>
              <h3 class="details-name">{{ utilisateurSelectionne.name }}</h3>
              <div class="details-username">@{{ utilisateurSelectionne.username }}</div>
              <div class="details-endpoint">
                <span class="method-badge method-sm">GET</span>
                <code>/users/{{ utilisateurSelectionne.id }}/posts</code>
              </div>
            </div>
          </div>

          <!-- Chargement des posts -->
          <div v-if="chargementPosts" class="posts-loading">
            <div class="mini-spinner"></div>
            Chargement des articles...
          </div>

          <!-- Posts chargés -->
          <div v-else>
            <div class="posts-count">
              📝 <strong>{{ postsUtilisateur.length }}</strong> articles publiés
            </div>
            <div class="posts-list">
              <div v-for="post in postsUtilisateur.slice(0, 4)" :key="post.id" class="post-item">
                <div class="post-title">{{ post.title }}</div>
                <div class="post-body">{{ post.body.substring(0, 80) }}...</div>
              </div>
              <div v-if="postsUtilisateur.length > 4" class="posts-more">
                + {{ postsUtilisateur.length - 4 }} autres articles
              </div>
            </div>
          </div>

          <div class="details-extra">
            <div class="extra-item">
              <span class="extra-label">Ville</span>
              <span>{{ utilisateurSelectionne.address.city }}</span>
            </div>
            <div class="extra-item">
              <span class="extra-label">Secteur</span>
              <span>{{ utilisateurSelectionne.company.bs }}</span>
            </div>
            <div class="extra-item">
              <span class="extra-label">Slogan</span>
              <span>{{ utilisateurSelectionne.company.catchPhrase }}</span>
            </div>
          </div>
        </div>

        <!-- Invite initiale -->
        <div v-else class="invite-msg">
          👆 Clique sur un utilisateur pour voir ses articles
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.api-container {
  font-family: system-ui, sans-serif;
}

/* En-tête API */
.api-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.api-endpoint {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}
.api-endpoint code {
  font-size: 0.82rem;
  color: #475569;
}
.method-badge {
  background: #dcfce7;
  color: #16a34a;
  font-weight: 700;
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  flex-shrink: 0;
}
.method-sm {
  font-size: 0.65rem;
  padding: 1px 6px;
}
.api-status {
  font-size: 0.82rem;
}
.status-loading { color: #f59e0b; }
.status-error { color: #dc2626; }
.status-ok { color: #16a34a; }
.btn-retry {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 7px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  transition: background 0.2s;
  flex-shrink: 0;
}
.btn-retry:hover:not(:disabled) {
  background: #2563eb;
}
.btn-retry:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Skeletons */
.skeletons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}
.skeleton-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.skel-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  flex-shrink: 0;
}
.skel-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.skel-line {
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.skel-line.wide { width: 80%; }
.skel-line.medium { width: 60%; }
.skel-line.short { width: 40%; }
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* État erreur */
.error-state {
  text-align: center;
  padding: 48px 24px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
}
.error-icon {
  font-size: 3rem;
  margin-bottom: 12px;
}
.error-state h3 {
  color: #dc2626;
  margin: 0 0 8px;
}
.error-message {
  font-family: monospace;
  background: #fee2e2;
  color: #991b1b;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.85rem;
  display: inline-block;
  margin: 8px 0;
}
.error-hint {
  color: #64748b;
  font-size: 0.875rem;
  margin-bottom: 20px;
}
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
}
.btn-primary:hover {
  background: #2563eb;
}

/* Grille utilisateurs */
.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.user-card {
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 14px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}
.user-card:hover {
  border-color: #93c5fd;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.12);
  transform: translateY(-2px);
}
.user-card.selected {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
}
.user-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.95rem;
  flex-shrink: 0;
}
.user-info {
  flex: 1;
  min-width: 0;
}
.user-name {
  font-weight: 700;
  font-size: 0.95rem;
  color: #1e293b;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.user-detail {
  font-size: 0.78rem;
  color: #64748b;
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.detail-icon {
  margin-right: 3px;
}
.user-company {
  font-size: 0.75rem;
  color: #7c3aed;
  margin-top: 6px;
  font-weight: 600;
}
.user-expand {
  color: #94a3b8;
  font-size: 0.75rem;
  flex-shrink: 0;
  align-self: center;
}

/* Panneau de détails */
.details-panel {
  background: white;
  border: 2px solid #3b82f6;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}
.details-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
}
.details-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 1.1rem;
  flex-shrink: 0;
}
.details-name {
  margin: 0 0 2px;
  font-size: 1.1rem;
  color: #1e293b;
}
.details-username {
  font-size: 0.82rem;
  color: #64748b;
  margin-bottom: 6px;
}
.details-endpoint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
}
.details-endpoint code {
  color: #7c3aed;
  font-size: 0.78rem;
}

/* Posts */
.posts-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 0.875rem;
  padding: 12px 0;
}
.mini-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #e2e8f0;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.posts-count {
  font-size: 0.875rem;
  color: #475569;
  margin-bottom: 12px;
  font-weight: 500;
}
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}
.post-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 14px;
}
.post-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
  text-transform: capitalize;
}
.post-body {
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.4;
}
.posts-more {
  text-align: center;
  color: #94a3b8;
  font-size: 0.78rem;
  font-style: italic;
}

/* Infos supplémentaires */
.details-extra {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 14px;
  border-top: 1px solid #e2e8f0;
}
.extra-item {
  background: #f1f5f9;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 0.78rem;
  flex: 1;
  min-width: 140px;
}
.extra-label {
  display: block;
  color: #94a3b8;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 3px;
}

/* Invitation */
.invite-msg {
  text-align: center;
  color: #94a3b8;
  font-size: 0.875rem;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
}
</style>
