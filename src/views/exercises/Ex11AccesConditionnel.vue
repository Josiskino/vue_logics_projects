<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 11,
  titre: 'Accès Conditionnel & Navigation Guards',
  niveau: 3,
  concepts: ['beforeEach', 'meta', 'navigation guards', 'localStorage'],
}

const enonce = `
<p>Les <strong>navigation guards</strong> de Vue Router permettent de contrôler l'accès aux routes avant la navigation. Comme ils s'appliquent au niveau de l'application entière, cet exercice simule leur comportement directement dans un composant.</p>
<p>Tu vas construire une mini-application d'authentification :</p>
<ul>
  <li>Un <strong>formulaire de connexion</strong> (nom d'utilisateur + mot de passe)</li>
  <li>3 <strong>"pages" simulées</strong> avec <code>v-if</code> : Accueil, Dashboard (protégé), Profil (protégé)</li>
  <li>Un <strong>panneau de logs</strong> qui montre la logique du guard en temps réel</li>
  <li>La session persiste grâce à <code>localStorage</code></li>
</ul>
<p><strong>Règle :</strong> si l'utilisateur n'est pas connecté et tente d'accéder à une page protégée, il est redirigé vers la page de connexion avec un message dans les logs.</p>
<p>Identifiants valides : <code>admin</code> / <code>1234</code> ou <code>user</code> / <code>abcd</code></p>
`

const savoir = [
  {
    titre: 'Navigation Guard — beforeEach',
    texte: `<p><code>router.beforeEach()</code> est appelé avant chaque navigation. Il reçoit <code>to</code> (destination), <code>from</code> (origine) et peut retourner <code>false</code> pour annuler ou une route pour rediriger.</p>`,
    code: `// router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    {
      path: '/dashboard',
      component: Dashboard,
      meta: { requiresAuth: true }
    },
    {
      path: '/profil',
      component: Profil,
      meta: { requiresAuth: true }
    },
    { path: '/login', component: Login },
  ]
})

router.beforeEach((to, from) => {
  const token = localStorage.getItem('auth_token')
  if (to.meta.requiresAuth && !token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router`,
  },
  {
    titre: 'Meta fields sur les routes',
    texte: `<p>Le champ <code>meta</code> d'une route permet d'attacher des données personnalisées. Ici on utilise <code>requiresAuth: true</code> pour marquer les routes protégées. Ces données sont accessibles via <code>to.meta</code> dans les guards.</p>`,
    code: `// Définition de route avec meta
{
  path: '/dashboard',
  component: Dashboard,
  meta: {
    requiresAuth: true,
    role: 'admin',        // exemple de meta custom
    titre: 'Dashboard'   // pour le <title> de la page
  }
}

// Dans le guard
router.beforeEach((to, from) => {
  // to.meta.requiresAuth → true
  // to.meta.role → 'admin'
})`,
  },
  {
    titre: 'Vérifier l\'auth via localStorage',
    texte: `<p>En pratique, on stocke un token JWT dans <code>localStorage</code> après connexion. Le guard vérifie sa présence. Pour une app sécurisée, valide aussi le token côté serveur.</p>`,
    code: `// Connexion : stocker le token
function login(credentials) {
  // Après validation côté serveur...
  localStorage.setItem('auth_token', response.token)
  localStorage.setItem('auth_user', JSON.stringify(response.user))
}

// Déconnexion : supprimer le token
function logout() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
  router.push('/login')
}

// Dans le guard : vérifier le token
const token = localStorage.getItem('auth_token')
if (!token) {
  return '/login'
}`,
  },
]

const indices = [
  `<strong>Étape 1 — État de l'auth :</strong> Crée <code>const estConnecte = ref(!!localStorage.getItem('auth_token'))</code> et une fonction <code>naviguerVers(page)</code> qui vérifie si la page est protégée avant d'y accéder.`,
  `<strong>Étape 2 — Logique du guard :</strong> Dans <code>naviguerVers(page)</code>, si la page est dans <code>pagesProtegees</code> et que <code>!estConnecte.value</code>, ajoute un log d'erreur et mets <code>pageCourante.value = 'login'</code> au lieu de la page demandée.`,
  `<strong>Étape 3 — Connexion :</strong> La fonction <code>seConnecter()</code> vérifie les identifiants, puis fait <code>localStorage.setItem('auth_token', token)</code>, met <code>estConnecte.value = true</code> et navigue vers la page d'accueil.`,
]

// ─── État de l'application ───────────────────────────────────────────────────

const UTILISATEURS_VALIDES = [
  { nom: 'admin', mdp: '1234', role: 'Administrateur', avatar: '👨‍💼' },
  { nom: 'user', mdp: 'abcd', role: 'Utilisateur', avatar: '👤' },
]

const PAGES_PROTEGEES = ['dashboard', 'profil']

const pageCourante = ref('accueil')
const estConnecte = ref(!!localStorage.getItem('auth_token'))
const utilisateurConnecte = ref(
  JSON.parse(localStorage.getItem('auth_user') || 'null')
)

// Formulaire de connexion
const nomUtilisateur = ref('')
const motDePasse = ref('')
const erreurConnexion = ref('')

// Logs du guard
const logsGard = ref([])
const afficherLogs = ref(true)

// ─── Fonctions ────────────────────────────────────────────────────────────────

function ajouterLog(message, type = 'info') {
  const maintenant = new Date().toLocaleTimeString('fr-FR')
  logsGard.value.unshift({ message, type, heure: maintenant })
  if (logsGard.value.length > 20) logsGard.value.pop()
}

function naviguerVers(page) {
  ajouterLog(`→ Tentative d'accès à /${page}`, 'tentative')

  // Simulation du beforeEach guard
  if (PAGES_PROTEGEES.includes(page) && !estConnecte.value) {
    ajouterLog(`✗ /${page} requiert auth — redirection vers /login`, 'erreur')
    pageCourante.value = 'login'
    return
  }

  ajouterLog(`✓ Accès autorisé à /${page}`, 'succes')
  pageCourante.value = page
}

function seConnecter() {
  erreurConnexion.value = ''
  ajouterLog(`→ Tentative de connexion pour "${nomUtilisateur.value}"`, 'tentative')

  const utilisateur = UTILISATEURS_VALIDES.find(
    (u) => u.nom === nomUtilisateur.value && u.mdp === motDePasse.value
  )

  if (!utilisateur) {
    erreurConnexion.value = 'Identifiants incorrects. Essaie admin/1234 ou user/abcd'
    ajouterLog('✗ Identifiants invalides', 'erreur')
    return
  }

  const token = `token_${utilisateur.nom}_${Date.now()}`
  localStorage.setItem('auth_token', token)
  localStorage.setItem('auth_user', JSON.stringify(utilisateur))

  estConnecte.value = true
  utilisateurConnecte.value = utilisateur
  nomUtilisateur.value = ''
  motDePasse.value = ''

  ajouterLog(`✓ Connexion réussie — token stocké dans localStorage`, 'succes')
  ajouterLog(`✓ Bienvenue ${utilisateur.avatar} ${utilisateur.nom} (${utilisateur.role})`, 'succes')
  pageCourante.value = 'accueil'
}

function seDeconnecter() {
  ajouterLog(`→ Déconnexion de ${utilisateurConnecte.value?.nom}`, 'tentative')
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
  estConnecte.value = false
  utilisateurConnecte.value = null
  ajouterLog('✓ Token supprimé du localStorage', 'succes')
  ajouterLog('✓ Redirection vers /login', 'succes')
  pageCourante.value = 'login'
}

function viderLogs() {
  logsGard.value = []
}

// Log initial
ajouterLog('🚀 Application démarrée — Guard actif', 'info')
if (estConnecte.value) {
  ajouterLog(`ℹ Token trouvé dans localStorage — session restaurée`, 'info')
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="app-container">

      <!-- Barre de navigation simulée -->
      <nav class="nav-bar">
        <div class="nav-brand">🛡️ MonApp</div>
        <div class="nav-links">
          <button
            class="nav-btn"
            :class="{ active: pageCourante === 'accueil' }"
            @click="naviguerVers('accueil')"
          >
            🏠 Accueil
          </button>
          <button
            class="nav-btn"
            :class="{ active: pageCourante === 'dashboard', protected: true }"
            @click="naviguerVers('dashboard')"
          >
            🔒 Dashboard
          </button>
          <button
            class="nav-btn"
            :class="{ active: pageCourante === 'profil', protected: true }"
            @click="naviguerVers('profil')"
          >
            🔒 Profil
          </button>
        </div>
        <div class="nav-auth">
          <span v-if="estConnecte" class="user-badge">
            {{ utilisateurConnecte?.avatar }} {{ utilisateurConnecte?.nom }}
          </span>
          <button v-if="estConnecte" class="btn-logout" @click="seDeconnecter">
            Déconnexion
          </button>
          <span v-else class="user-badge guest">👤 Invité</span>
        </div>
      </nav>

      <!-- URL simulée -->
      <div class="url-bar">
        <span class="url-protocol">http://localhost:5173</span>
        <span class="url-path">/{{ pageCourante }}</span>
        <span v-if="PAGES_PROTEGEES.includes(pageCourante)" class="route-meta">
          meta: { requiresAuth: true }
        </span>
      </div>

      <div class="main-layout">
        <!-- Zone de page principale -->
        <div class="page-area">

          <!-- Page : Accueil -->
          <div v-if="pageCourante === 'accueil'" class="page page-accueil">
            <h2>🏠 Page d'Accueil</h2>
            <p>Bienvenue sur MonApp ! Cette page est <strong>publique</strong>.</p>
            <div class="page-cards">
              <div class="info-card">
                <div class="card-icon">🔓</div>
                <div class="card-title">Accueil</div>
                <div class="card-desc">Accessible à tous</div>
              </div>
              <div class="info-card protected-card" @click="naviguerVers('dashboard')">
                <div class="card-icon">🔒</div>
                <div class="card-title">Dashboard</div>
                <div class="card-desc">Requiert authentification</div>
              </div>
              <div class="info-card protected-card" @click="naviguerVers('profil')">
                <div class="card-icon">🔒</div>
                <div class="card-title">Profil</div>
                <div class="card-desc">Requiert authentification</div>
              </div>
            </div>
            <p v-if="!estConnecte" class="hint-msg">
              💡 Essaie de cliquer sur Dashboard ou Profil sans te connecter !
            </p>
          </div>

          <!-- Page : Login -->
          <div v-else-if="pageCourante === 'login'" class="page page-login">
            <h2>🔑 Connexion</h2>
            <p class="login-sub">Identifiants : <code>admin / 1234</code> ou <code>user / abcd</code></p>
            <form class="login-form" @submit.prevent="seConnecter">
              <div class="form-group">
                <label>Nom d'utilisateur</label>
                <input
                  v-model="nomUtilisateur"
                  type="text"
                  placeholder="admin"
                  autocomplete="username"
                />
              </div>
              <div class="form-group">
                <label>Mot de passe</label>
                <input
                  v-model="motDePasse"
                  type="password"
                  placeholder="••••"
                  autocomplete="current-password"
                />
              </div>
              <div v-if="erreurConnexion" class="error-msg">⚠️ {{ erreurConnexion }}</div>
              <button type="submit" class="btn-primary">Se connecter</button>
            </form>
          </div>

          <!-- Page : Dashboard (protégée) -->
          <div v-else-if="pageCourante === 'dashboard'" class="page page-dashboard">
            <h2>📊 Dashboard</h2>
            <div class="auth-badge">✅ Accès autorisé — Token valide</div>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-value">1 284</div>
                <div class="stat-label">Utilisateurs</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">42</div>
                <div class="stat-label">Projets actifs</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">98%</div>
                <div class="stat-label">Disponibilité</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">7</div>
                <div class="stat-label">Alertes</div>
              </div>
            </div>
            <div class="token-display">
              <strong>Token localStorage :</strong>
              <code>{{ localStorage.getItem('auth_token') }}</code>
            </div>
          </div>

          <!-- Page : Profil (protégée) -->
          <div v-else-if="pageCourante === 'profil'" class="page page-profil">
            <h2>👤 Profil Utilisateur</h2>
            <div class="auth-badge">✅ Accès autorisé — Token valide</div>
            <div class="profil-card">
              <div class="profil-avatar">{{ utilisateurConnecte?.avatar }}</div>
              <div class="profil-info">
                <div class="profil-name">{{ utilisateurConnecte?.nom }}</div>
                <div class="profil-role">{{ utilisateurConnecte?.role }}</div>
                <div class="profil-detail">📧 {{ utilisateurConnecte?.nom }}@monapp.fr</div>
                <div class="profil-detail">📅 Membre depuis mars 2024</div>
              </div>
            </div>
          </div>

        </div>

        <!-- Panneau des logs du Guard -->
        <div class="logs-panel">
          <div class="logs-header">
            <span>🛡️ Guard Log</span>
            <div class="logs-actions">
              <button class="btn-sm" @click="afficherLogs = !afficherLogs">
                {{ afficherLogs ? 'Masquer' : 'Afficher' }}
              </button>
              <button class="btn-sm" @click="viderLogs">Vider</button>
            </div>
          </div>
          <div v-if="afficherLogs" class="logs-body">
            <div
              v-for="(log, i) in logsGard"
              :key="i"
              class="log-entry"
              :class="log.type"
            >
              <span class="log-time">{{ log.heure }}</span>
              <span class="log-msg">{{ log.message }}</span>
            </div>
            <div v-if="logsGard.length === 0" class="log-empty">
              Aucun log pour l'instant...
            </div>
          </div>
          <div class="logs-legend">
            <span class="legend-item tentative">● Tentative</span>
            <span class="legend-item succes">● Succès</span>
            <span class="legend-item erreur">● Refus</span>
          </div>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.app-container {
  font-family: system-ui, sans-serif;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #f8fafc;
}

/* Navigation */
.nav-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #1e293b;
  padding: 10px 16px;
  flex-wrap: wrap;
}
.nav-brand {
  color: #f8fafc;
  font-weight: 700;
  font-size: 1rem;
  margin-right: 8px;
}
.nav-links {
  display: flex;
  gap: 4px;
  flex: 1;
}
.nav-btn {
  background: transparent;
  border: 1px solid #475569;
  color: #cbd5e1;
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
  transition: all 0.2s;
}
.nav-btn:hover {
  background: #334155;
  color: #f8fafc;
}
.nav-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}
.nav-btn.protected {
  border-color: #f59e0b;
}
.nav-btn.protected:not(.active):hover {
  background: #78350f;
  border-color: #f59e0b;
}
.nav-auth {
  display: flex;
  align-items: center;
  gap: 8px;
}
.user-badge {
  background: #334155;
  color: #94a3b8;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
}
.user-badge.guest {
  color: #64748b;
}
.btn-logout {
  background: #dc2626;
  border: none;
  color: white;
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
}
.btn-logout:hover {
  background: #b91c1c;
}

/* URL bar */
.url-bar {
  display: flex;
  align-items: center;
  gap: 0;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
  padding: 6px 16px;
  font-family: monospace;
  font-size: 0.82rem;
}
.url-protocol {
  color: #64748b;
}
.url-path {
  color: #1d4ed8;
  font-weight: 600;
}
.route-meta {
  margin-left: 16px;
  background: #fef3c7;
  color: #92400e;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
}

/* Layout principal */
.main-layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 0;
  min-height: 380px;
}

/* Zone de page */
.page-area {
  padding: 24px;
  background: white;
}
.page h2 {
  margin: 0 0 12px;
  font-size: 1.3rem;
  color: #1e293b;
}
.page p {
  color: #475569;
  margin: 0 0 16px;
}

/* Page Accueil */
.page-cards {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.info-card {
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 10px;
  padding: 16px;
  text-align: center;
  min-width: 120px;
}
.protected-card {
  background: #fff7ed;
  border-color: #fed7aa;
  cursor: pointer;
  transition: transform 0.15s;
}
.protected-card:hover {
  transform: translateY(-2px);
}
.card-icon {
  font-size: 1.5rem;
  margin-bottom: 6px;
}
.card-title {
  font-weight: 600;
  font-size: 0.9rem;
  color: #1e293b;
}
.card-desc {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 4px;
}
.hint-msg {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  padding: 10px 14px;
  color: #1d4ed8;
  font-size: 0.875rem;
}

/* Page Login */
.login-sub {
  font-size: 0.875rem;
  color: #64748b;
  margin-bottom: 20px;
}
.login-form {
  max-width: 340px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}
.form-group input {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}
.form-group input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
.error-msg {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 8px 12px;
  color: #dc2626;
  font-size: 0.85rem;
}
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-primary:hover {
  background: #2563eb;
}

/* Page Dashboard */
.auth-badge {
  display: inline-block;
  background: #dcfce7;
  color: #16a34a;
  border: 1px solid #86efac;
  border-radius: 20px;
  padding: 4px 14px;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 20px;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.stat-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 16px;
  text-align: center;
}
.stat-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1e293b;
}
.stat-label {
  font-size: 0.8rem;
  color: #64748b;
  margin-top: 4px;
}
.token-display {
  background: #f1f5f9;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.78rem;
  color: #475569;
  word-break: break-all;
}
.token-display code {
  color: #7c3aed;
}

/* Page Profil */
.profil-card {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  max-width: 360px;
}
.profil-avatar {
  font-size: 3rem;
  line-height: 1;
}
.profil-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.profil-name {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
}
.profil-role {
  font-size: 0.85rem;
  color: #3b82f6;
  font-weight: 600;
}
.profil-detail {
  font-size: 0.82rem;
  color: #64748b;
}

/* Logs panel */
.logs-panel {
  background: #0f172a;
  border-left: 1px solid #1e293b;
  display: flex;
  flex-direction: column;
}
.logs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #1e293b;
  color: #94a3b8;
  font-size: 0.82rem;
  font-weight: 600;
  font-family: monospace;
}
.logs-actions {
  display: flex;
  gap: 6px;
}
.btn-sm {
  background: #334155;
  border: none;
  color: #94a3b8;
  padding: 3px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
}
.btn-sm:hover {
  background: #475569;
}
.logs-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  max-height: 310px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.log-entry {
  display: flex;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.72rem;
  line-height: 1.4;
}
.log-time {
  color: #475569;
  flex-shrink: 0;
}
.log-msg {
  color: #94a3b8;
}
.log-entry.tentative .log-msg {
  color: #fbbf24;
}
.log-entry.succes .log-msg {
  color: #34d399;
}
.log-entry.erreur .log-msg {
  color: #f87171;
}
.log-entry.info .log-msg {
  color: #60a5fa;
}
.log-empty {
  color: #334155;
  font-family: monospace;
  font-size: 0.8rem;
  padding: 8px;
  text-align: center;
}
.logs-legend {
  display: flex;
  gap: 10px;
  padding: 6px 12px;
  border-top: 1px solid #1e293b;
  background: #0f172a;
}
.legend-item {
  font-size: 0.7rem;
  font-family: monospace;
}
.legend-item.tentative { color: #fbbf24; }
.legend-item.succes { color: #34d399; }
.legend-item.erreur { color: #f87171; }

@media (max-width: 700px) {
  .main-layout {
    grid-template-columns: 1fr;
  }
  .logs-panel {
    border-left: none;
    border-top: 1px solid #1e293b;
  }
}
</style>
