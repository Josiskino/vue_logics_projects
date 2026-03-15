<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 10,
  titre: 'Navigation avec Vue Router',
  niveau: 3,
  concepts: ['useRoute', 'useRouter', 'query strings', 'navigation programmatique'],
}

const enonce = `
<p>Tu vas explorer <strong>Vue Router</strong> en action — la route courante, la navigation programmatique et les query strings.</p>
<ul>
  <li><strong>Zone 1 — Infos de route</strong> : affiche <code>route.path</code>, <code>route.name</code>, <code>route.params</code> et <code>route.query</code> en temps réel</li>
  <li><strong>Zone 2 — Navigation programmatique</strong> : des boutons utilisent <code>router.push()</code> pour naviguer vers d'autres exercices</li>
  <li><strong>Zone 3 — Query strings</strong> : une barre de recherche ajoute <code>?q=...</code> à l'URL et le résultat est lu depuis <code>route.query.q</code></li>
</ul>
<p>Observe l'URL dans ton navigateur — elle change à chaque interaction !</p>
`

const savoir = [
  {
    titre: 'useRoute() — accéder aux informations de la route courante',
    texte: `<code>useRoute()</code> retourne l'objet route réactif. Il contient toutes les informations sur la page actuelle : chemin, paramètres de segment, query string, nom de route, etc.`,
    code: `import { useRoute } from 'vue-router'

const route = useRoute()

// route.path    → '/exercises/10'
// route.name    → 'exercise-10' (nom défini dans le router)
// route.params  → { id: '10' } (segments :id dans l'URL)
// route.query   → { q: 'vue', page: '2' } (après le ?)
// route.hash    → '#section-1' (après le #)
// route.fullPath → '/exercises/10?q=vue#section-1'

// route est réactif : watch() fonctionne dessus
watch(() => route.query.q, (newVal) => {
  console.log('Recherche :', newVal)
})`,
    lien: 'https://router.vuejs.org/api/interfaces/RouteLocationNormalizedLoaded.html',
  },
  {
    titre: 'useRouter() — navigation programmatique',
    texte: `<code>useRouter()</code> retourne l'instance du routeur. Elle permet de <strong>naviguer par code</strong> (pas seulement avec <code>&lt;RouterLink&gt;</code>). Utile après un formulaire, une authentification, un délai, etc.`,
    code: `import { useRouter } from 'vue-router'

const router = useRouter()

// Naviguer vers une route nommée
router.push({ name: 'home' })

// Naviguer avec un chemin
router.push('/exercises/05')

// Avec des query strings
router.push({ path: '/search', query: { q: 'pinia', page: 1 } })
// → URL : /search?q=pinia&page=1

// Avec un paramètre de route
router.push({ name: 'article', params: { id: 42 } })

// Revenir en arrière
router.back()

// Remplacer sans ajouter à l'historique
router.replace({ path: '/nouveau-chemin' })`,
    lien: 'https://router.vuejs.org/guide/essentials/navigation.html',
  },
  {
    titre: 'Query strings — ?clé=valeur vs paramètres :id',
    texte: `Il existe deux façons de passer des données dans une URL. Les <strong>paramètres de route</strong> (<code>:id</code>) font partie du chemin et sont obligatoires. Les <strong>query strings</strong> (<code>?q=vue</code>) sont optionnels et servent souvent pour les filtres, recherches, pagination.`,
    code: `// Paramètre de route — dans la définition du routeur :
{ path: '/articles/:id', component: Article }
// URL : /articles/42
// Accès : route.params.id  → '42'

// Query string — pas besoin de définition dans le routeur
// URL : /articles?categorie=vue&page=2
// Accès : route.query.categorie → 'vue'
//         route.query.page      → '2'

// Ajouter un query string sans changer la route :
router.push({ query: { ...route.query, q: recherche } })

// Supprimer un query string :
router.push({ query: { ...route.query, q: undefined } })`,
  },
]

const indices = [
  `Pour lire le query string initial au chargement, initialise ta ref de recherche avec <code>ref(route.query.q || '')</code>. Ainsi, si l'URL contient déjà <code>?q=vue</code>, le champ est pré-rempli.`,
  `Pour mettre à jour l'URL sans recharger la page : <code>router.push({ query: { ...route.query, q: recherche.value || undefined } })</code>. Utiliser <code>undefined</code> supprime la clé du query.`,
  `Pour écouter les changements de query depuis l'extérieur (ex: bouton retour du navigateur), utilise <code>watch(() => route.query.q, (val) => { recherche.value = val || '' })</code>.`,
]

// ── Code de l'étudiant ────────────────────────────────────────────────────

// TODO 1 : initialise useRoute() et useRouter()
const route = useRoute()
const router = useRouter()

// TODO 2 : ref pour la barre de recherche — initialise avec route.query.q si présent
const recherche = ref(route.query.q || '')

// TODO 3 : computed qui formate les infos de route pour l'affichage
const infosRoute = computed(() => ({
  path: route.path,
  name: String(route.name ?? '—'),
  params: JSON.stringify(route.params, null, 2),
  query: JSON.stringify(route.query, null, 2),
  fullPath: route.fullPath,
}))

// TODO 4 : fonction pour appliquer la recherche (met à jour l'URL avec ?q=...)
function appliquerRecherche() {
  router.push({
    query: {
      ...route.query,
      q: recherche.value || undefined,
    },
  })
}

// TODO 5 : écoute les changements du query string (ex: bouton retour navigateur)
watch(
  () => route.query.q,
  (val) => {
    recherche.value = val || ''
  },
)

// TODO 6 : navigation programmatique vers d'autres exercices
function allerVers(exercice) {
  router.push(exercice)
}

function allerRetour() {
  router.back()
}

// ── Données de démonstration ───────────────────────────────────────────────

const exercicesDemo = [
  { label: 'Exercice 01 — Compteur', path: '/exercises/01' },
  { label: 'Exercice 06 — Notation', path: '/exercises/06' },
  { label: 'Exercice 07 — Modal',    path: '/exercises/07' },
  { label: 'Exercice 08 — Accordéon', path: '/exercises/08' },
  { label: 'Exercice 09 — Panier',   path: '/exercises/09' },
]

// Résultats de recherche simulés (articles de blog)
const articles = [
  { id: 1, titre: 'Introduction à Vue 3',        tags: ['vue', 'débutant', 'composition api'] },
  { id: 2, titre: 'Pinia vs Vuex : quel choix ?', tags: ['pinia', 'vuex', 'state management'] },
  { id: 3, titre: 'Vue Router en profondeur',     tags: ['vue', 'router', 'navigation'] },
  { id: 4, titre: 'Composables et réutilisabilité', tags: ['vue', 'composables', 'composition api'] },
  { id: 5, titre: 'Tester ses composants Vue',   tags: ['vue', 'vitest', 'test'] },
  { id: 6, titre: 'Nuxt 3 — Le guide complet',   tags: ['nuxt', 'vue', 'ssr'] },
]

const articlesFiltres = computed(() => {
  const terme = (route.query.q || '').toLowerCase().trim()
  if (!terme) return articles
  return articles.filter(
    (a) =>
      a.titre.toLowerCase().includes(terme) ||
      a.tags.some((t) => t.includes(terme)),
  )
})
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- ── Zone 1 : Infos de la route courante ───────────────────────── -->
      <section class="zone">
        <div class="zone-header zone-header--bleu">
          <span class="zone-num">1</span>
          <h3>Informations de la route courante</h3>
          <code class="zone-code">useRoute()</code>
        </div>

        <div class="route-grid">
          <div class="route-prop">
            <span class="prop-label">route.path</span>
            <span class="prop-val">{{ infosRoute.path }}</span>
          </div>
          <div class="route-prop">
            <span class="prop-label">route.name</span>
            <span class="prop-val">{{ infosRoute.name }}</span>
          </div>
          <div class="route-prop">
            <span class="prop-label">route.fullPath</span>
            <span class="prop-val prop-val--accent">{{ infosRoute.fullPath }}</span>
          </div>
          <div class="route-prop route-prop--full">
            <span class="prop-label">route.params</span>
            <pre class="prop-json">{{ infosRoute.params }}</pre>
          </div>
          <div class="route-prop route-prop--full">
            <span class="prop-label">route.query</span>
            <pre class="prop-json">{{ infosRoute.query }}</pre>
          </div>
        </div>
      </section>

      <!-- ── Zone 2 : Navigation programmatique ───────────────────────── -->
      <section class="zone">
        <div class="zone-header zone-header--violet">
          <span class="zone-num">2</span>
          <h3>Navigation programmatique</h3>
          <code class="zone-code">router.push()</code>
        </div>

        <p class="zone-desc">
          Ces boutons utilisent <code>router.push()</code> — observe l'URL changer dans le navigateur !
        </p>

        <div class="nav-boutons">
          <button
            v-for="ex in exercicesDemo"
            :key="ex.path"
            class="btn btn-nav"
            :class="{ actif: route.path === ex.path }"
            @click="allerVers(ex.path)"
          >
            {{ ex.label }}
          </button>
        </div>

        <div class="nav-special">
          <button class="btn btn-retour" @click="allerRetour">
            ← Retour (router.back())
          </button>
          <button class="btn btn-accueil" @click="allerVers('/')">
            🏠 Accueil (router.push('/'))
          </button>
        </div>
      </section>

      <!-- ── Zone 3 : Query strings ────────────────────────────────────── -->
      <section class="zone">
        <div class="zone-header zone-header--vert">
          <span class="zone-num">3</span>
          <h3>Query strings — recherche dans les articles</h3>
          <code class="zone-code">?q=...</code>
        </div>

        <p class="zone-desc">
          La saisie met à jour <code>?q=...</code> dans l'URL. Colle cette URL à un ami — la recherche sera conservée !
        </p>

        <div class="recherche-bar">
          <input
            v-model="recherche"
            type="text"
            placeholder="Chercher : vue, pinia, router..."
            class="recherche-input"
            @keydown.enter="appliquerRecherche"
          />
          <button class="btn btn-recherche" @click="appliquerRecherche">
            Rechercher
          </button>
          <button
            v-if="route.query.q"
            class="btn btn-effacer"
            @click="recherche = ''; appliquerRecherche()"
          >
            ✕ Effacer
          </button>
        </div>

        <!-- Indicateur query string actif -->
        <div v-if="route.query.q" class="query-badge">
          URL : <strong>{{ route.fullPath }}</strong>
          — <em>{{ articlesFiltres.length }} résultat(s)</em>
        </div>

        <!-- Liste d'articles filtrés -->
        <div class="articles-liste">
          <div
            v-for="article in articlesFiltres"
            :key="article.id"
            class="article-item"
          >
            <span class="article-titre">{{ article.titre }}</span>
            <div class="article-tags">
              <span
                v-for="tag in article.tags"
                :key="tag"
                class="tag"
                :class="{ 'tag--actif': route.query.q && tag.includes(route.query.q.toLowerCase()) }"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div v-if="articlesFiltres.length === 0" class="aucun-resultat">
            Aucun article trouvé pour « {{ route.query.q }} »
          </div>
        </div>
      </section>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* ── Zones ────────────────────────────────────────────────────────────── */
.zone {
  border: 1.5px solid #e2e8f0;
  border-radius: 0.75rem;
  overflow: hidden;
}

.zone-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  flex-wrap: wrap;
}

.zone-header h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
  flex: 1;
}

.zone-header--bleu  { background: #2563eb; }
.zone-header--violet { background: #7c3aed; }
.zone-header--vert  { background: #16a34a; }

.zone-num {
  width: 1.6rem;
  height: 1.6rem;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}

.zone-code {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  padding: 0.15em 0.5em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.78rem;
  white-space: nowrap;
}

.zone-desc {
  padding: 0.75rem 1.25rem 0;
  font-size: 0.85rem;
  color: #64748b;
  margin: 0;
}

.zone-desc code {
  background: #e2e8f0;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.85em;
}

/* ── Zone 1 : Infos de route ──────────────────────────────────────────── */
.route-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
}

.route-prop {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.65rem 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.route-prop--full {
  grid-column: 1 / -1;
}

.prop-label {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
  font-family: monospace;
}

.prop-val {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
  font-family: monospace;
  word-break: break-all;
}

.prop-val--accent { color: #2563eb; }

.prop-json {
  font-size: 0.78rem;
  color: #475569;
  font-family: monospace;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}

/* ── Zone 2 : Navigation ──────────────────────────────────────────────── */
.nav-boutons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1rem 1.25rem 0.5rem;
}

.btn {
  padding: 0.55rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}

.btn:hover { opacity: 0.85; }
.btn:active { transform: scale(0.97); }

.btn-nav {
  background: #f1f5f9;
  color: #475569;
  border: 1.5px solid #e2e8f0;
}

.btn-nav:hover {
  background: #e2e8f0;
  opacity: 1;
}

.btn-nav.actif {
  background: #7c3aed;
  color: #fff;
  border-color: #7c3aed;
}

.nav-special {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.5rem 1.25rem 1rem;
}

.btn-retour  { background: #f8fafc; color: #64748b; border: 1.5px solid #e2e8f0; }
.btn-accueil { background: #1e293b; color: #fff; }

/* ── Zone 3 : Recherche ───────────────────────────────────────────────── */
.recherche-bar {
  display: flex;
  gap: 0.5rem;
  padding: 1rem 1.25rem 0.5rem;
  flex-wrap: wrap;
}

.recherche-input {
  flex: 1;
  min-width: 200px;
  padding: 0.55rem 0.875rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.15s;
}

.recherche-input:focus { border-color: #16a34a; }

.btn-recherche { background: #16a34a; color: #fff; }
.btn-effacer   { background: #fee2e2; color: #ef4444; border: 1.5px solid #fecaca; }

.query-badge {
  margin: 0 1.25rem 0.5rem;
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  color: #15803d;
  padding: 0.5rem 0.875rem;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  word-break: break-all;
}

.query-badge strong { font-family: monospace; }

.articles-liste {
  padding: 0.5rem 1.25rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.article-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  transition: border-color 0.15s;
  cursor: pointer;
}

.article-item:hover { border-color: #bbf7d0; background: #fff; }

.article-titre {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.tag {
  background: #e2e8f0;
  color: #64748b;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.15em 0.5em;
  border-radius: 999px;
  font-family: monospace;
  transition: background 0.15s, color 0.15s;
}

.tag--actif {
  background: #dcfce7;
  color: #16a34a;
}

.aucun-resultat {
  text-align: center;
  color: #94a3b8;
  font-style: italic;
  padding: 1.5rem;
  font-size: 0.9rem;
}
</style>
