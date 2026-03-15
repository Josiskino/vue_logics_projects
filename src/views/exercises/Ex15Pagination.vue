<script setup>
import { ref, computed, watch } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 15,
  titre: 'Pagination & Filtrage avec computed',
  niveau: 4,
  concepts: ['computed', 'pagination', 'watch', 'slice'],
}

const enonce = `
<p>La pagination côté client est un cas d'usage parfait pour les <strong>propriétés calculées</strong> (<code>computed</code>). Toute la logique de pagination découle de deux valeurs : la page courante et le filtre de recherche.</p>
<p>Tu vas construire une liste paginée de 50 pays du monde :</p>
<ul>
  <li>📄 <strong>8 pays par page</strong> avec boutons Précédent / Suivant</li>
  <li>🔢 <strong>Numéros de page</strong> (max 5 visibles, avec ellipsis <code>…</code> pour les grands ensembles)</li>
  <li>⏭️ <strong>Aller à la première/dernière</strong> page</li>
  <li>📊 <strong>Indicateurs</strong> : "Page X de Y" et "Affichage X-Y de Z résultats"</li>
  <li>🔍 <strong>Filtre de recherche</strong> qui réinitialise automatiquement la page à 1</li>
</ul>
<p>Toute la logique est dans des <code>computed()</code> — la vue est entièrement réactive.</p>
`

const savoir = [
  {
    titre: 'computed() pour la logique de pagination',
    texte: `<p>Chaque donnée dérivée est un <code>computed</code>. Quand <code>pageCourante</code> ou <code>recherche</code> change, tout se recalcule automatiquement et le template se met à jour.</p>`,
    code: `import { ref, computed } from 'vue'

const parPage = 8
const pageCourante = ref(1)
const recherche = ref('')

// 1. Filtrer les données
const paysFiltres = computed(() =>
  pays.filter(p =>
    p.nom.toLowerCase().includes(recherche.value.toLowerCase())
  )
)

// 2. Nombre total de pages
const totalPages = computed(() =>
  Math.ceil(paysFiltres.value.length / parPage)
)

// 3. Éléments de la page courante
const paysPage = computed(() => {
  const debut = (pageCourante.value - 1) * parPage
  const fin = debut + parPage
  return paysFiltres.value.slice(debut, fin)
})

// 4. Texte d'info
const infoResultats = computed(() => {
  const debut = (pageCourante.value - 1) * parPage + 1
  const fin = Math.min(pageCourante.value * parPage, paysFiltres.value.length)
  return \`Affichage \${debut}-\${fin} de \${paysFiltres.value.length} résultats\`
})`,
  },
  {
    titre: 'watch() pour réinitialiser la page sur recherche',
    texte: `<p>Quand l'utilisateur filtre, il faut revenir à la page 1 sinon il peut se retrouver sur une page qui n'existe plus.</p>`,
    code: `import { watch } from 'vue'

// Quand la recherche change, retour à la page 1
watch(recherche, () => {
  pageCourante.value = 1
})

// Équivalent avec watchEffect :
// watchEffect(() => {
//   recherche.value // déclare la dépendance
//   pageCourante.value = 1
// })`,
  },
  {
    titre: 'Array.slice() pour extraire la page courante',
    texte: `<p><code>Array.slice(début, fin)</code> extrait une portion du tableau sans le modifier. L'index de début est inclusif, l'index de fin est exclusif.</p>`,
    code: `// 8 éléments par page, page 3 (index 0)
const parPage = 8
const page = 3

const debut = (page - 1) * parPage  // → 16
const fin = debut + parPage          // → 24

const elementsPage = tableau.slice(debut, fin)
// → éléments aux index 16, 17, 18, ..., 23

// Exemples visuels :
// Page 1 : slice(0, 8)   → index 0 à 7
// Page 2 : slice(8, 16)  → index 8 à 15
// Page 3 : slice(16, 24) → index 16 à 23`,
  },
  {
    titre: 'Numéros de page avec ellipsis (…)',
    texte: `<p>Pour les grands ensembles, on affiche au maximum 5 numéros de page autour de la page courante, avec des points de suspension pour les sauts.</p>`,
    code: `// computed qui retourne les numéros à afficher
const numerosPages = computed(() => {
  const total = totalPages.value
  const courante = pageCourante.value

  if (total <= 5) {
    // Moins de 5 pages → toutes les afficher
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages = new Set([1, total]) // toujours la 1ère et dernière

  // 2 pages de chaque côté de la courante
  for (let i = Math.max(2, courante - 1); i <= Math.min(total - 1, courante + 1); i++) {
    pages.add(i)
  }

  // Convertir en tableau trié, insérer '...' si nécessaire
  const triees = [...pages].sort((a, b) => a - b)
  const resultat = []
  for (let i = 0; i < triees.length; i++) {
    if (i > 0 && triees[i] - triees[i - 1] > 1) {
      resultat.push('...')
    }
    resultat.push(triees[i])
  }
  return resultat
})`,
  },
]

const indices = [
  `<strong>Indice 1 — Filtrage et total de pages :</strong> <code>const paysFiltres = computed(() => pays.filter(p => p.nom.toLowerCase().includes(recherche.value.toLowerCase())))</code> — puis <code>const totalPages = computed(() => Math.ceil(paysFiltres.value.length / parPage))</code>`,
  `<strong>Indice 2 — Elements de la page :</strong> <code>const paysPage = computed(() => paysFiltres.value.slice((pageCourante.value - 1) * parPage, pageCourante.value * parPage))</code> — slice prend l'index de début (inclusif) et de fin (exclusif).`,
  `<strong>Indice 3 — Reset sur recherche :</strong> <code>watch(recherche, () => { pageCourante.value = 1 })</code> — indispensable pour éviter de rester sur une page qui n'existe plus après filtrage.`,
]

// ─── Données (50 pays) ────────────────────────────────────────────────────────

const pays = [
  { nom: 'France', capitale: 'Paris', continent: 'Europe', population: '68M', drapeau: '🇫🇷' },
  { nom: 'Allemagne', capitale: 'Berlin', continent: 'Europe', population: '84M', drapeau: '🇩🇪' },
  { nom: 'Espagne', capitale: 'Madrid', continent: 'Europe', population: '47M', drapeau: '🇪🇸' },
  { nom: 'Italie', capitale: 'Rome', continent: 'Europe', population: '60M', drapeau: '🇮🇹' },
  { nom: 'Portugal', capitale: 'Lisbonne', continent: 'Europe', population: '10M', drapeau: '🇵🇹' },
  { nom: 'Pays-Bas', capitale: 'Amsterdam', continent: 'Europe', population: '17M', drapeau: '🇳🇱' },
  { nom: 'Belgique', capitale: 'Bruxelles', continent: 'Europe', population: '11M', drapeau: '🇧🇪' },
  { nom: 'Suisse', capitale: 'Berne', continent: 'Europe', population: '8M', drapeau: '🇨🇭' },
  { nom: 'Suède', capitale: 'Stockholm', continent: 'Europe', population: '10M', drapeau: '🇸🇪' },
  { nom: 'Norvège', capitale: 'Oslo', continent: 'Europe', population: '5M', drapeau: '🇳🇴' },
  { nom: 'Danemark', capitale: 'Copenhague', continent: 'Europe', population: '6M', drapeau: '🇩🇰' },
  { nom: 'Finlande', capitale: 'Helsinki', continent: 'Europe', population: '5M', drapeau: '🇫🇮' },
  { nom: 'Pologne', capitale: 'Varsovie', continent: 'Europe', population: '38M', drapeau: '🇵🇱' },
  { nom: 'Autriche', capitale: 'Vienne', continent: 'Europe', population: '9M', drapeau: '🇦🇹' },
  { nom: 'Grèce', capitale: 'Athènes', continent: 'Europe', population: '11M', drapeau: '🇬🇷' },
  { nom: 'États-Unis', capitale: 'Washington', continent: 'Amérique', population: '335M', drapeau: '🇺🇸' },
  { nom: 'Canada', capitale: 'Ottawa', continent: 'Amérique', population: '38M', drapeau: '🇨🇦' },
  { nom: 'Mexique', capitale: 'Mexico', continent: 'Amérique', population: '130M', drapeau: '🇲🇽' },
  { nom: 'Brésil', capitale: 'Brasília', continent: 'Amérique', population: '215M', drapeau: '🇧🇷' },
  { nom: 'Argentine', capitale: 'Buenos Aires', continent: 'Amérique', population: '46M', drapeau: '🇦🇷' },
  { nom: 'Colombie', capitale: 'Bogotá', continent: 'Amérique', population: '52M', drapeau: '🇨🇴' },
  { nom: 'Chili', capitale: 'Santiago', continent: 'Amérique', population: '19M', drapeau: '🇨🇱' },
  { nom: 'Pérou', capitale: 'Lima', continent: 'Amérique', population: '33M', drapeau: '🇵🇪' },
  { nom: 'Japon', capitale: 'Tokyo', continent: 'Asie', population: '125M', drapeau: '🇯🇵' },
  { nom: 'Chine', capitale: 'Pékin', continent: 'Asie', population: '1.4G', drapeau: '🇨🇳' },
  { nom: 'Inde', capitale: 'New Delhi', continent: 'Asie', population: '1.4G', drapeau: '🇮🇳' },
  { nom: 'Corée du Sud', capitale: 'Séoul', continent: 'Asie', population: '52M', drapeau: '🇰🇷' },
  { nom: 'Indonésie', capitale: 'Jakarta', continent: 'Asie', population: '275M', drapeau: '🇮🇩' },
  { nom: 'Thaïlande', capitale: 'Bangkok', continent: 'Asie', population: '70M', drapeau: '🇹🇭' },
  { nom: 'Vietnam', capitale: 'Hanoï', continent: 'Asie', population: '97M', drapeau: '🇻🇳' },
  { nom: 'Philippines', capitale: 'Manille', continent: 'Asie', population: '115M', drapeau: '🇵🇭' },
  { nom: 'Pakistan', capitale: 'Islamabad', continent: 'Asie', population: '225M', drapeau: '🇵🇰' },
  { nom: 'Bangladesh', capitale: 'Dhaka', continent: 'Asie', population: '170M', drapeau: '🇧🇩' },
  { nom: 'Turquie', capitale: 'Ankara', continent: 'Asie', population: '85M', drapeau: '🇹🇷' },
  { nom: 'Maroc', capitale: 'Rabat', continent: 'Afrique', population: '37M', drapeau: '🇲🇦' },
  { nom: 'Algérie', capitale: 'Alger', continent: 'Afrique', population: '45M', drapeau: '🇩🇿' },
  { nom: 'Tunisie', capitale: 'Tunis', continent: 'Afrique', population: '12M', drapeau: '🇹🇳' },
  { nom: 'Égypte', capitale: 'Le Caire', continent: 'Afrique', population: '105M', drapeau: '🇪🇬' },
  { nom: 'Nigeria', capitale: 'Abuja', continent: 'Afrique', population: '220M', drapeau: '🇳🇬' },
  { nom: 'Afrique du Sud', capitale: 'Pretoria', continent: 'Afrique', population: '60M', drapeau: '🇿🇦' },
  { nom: 'Kenya', capitale: 'Nairobi', continent: 'Afrique', population: '55M', drapeau: '🇰🇪' },
  { nom: 'Éthiopie', capitale: 'Addis-Abeba', continent: 'Afrique', population: '120M', drapeau: '🇪🇹' },
  { nom: 'Ghana', capitale: 'Accra', continent: 'Afrique', population: '32M', drapeau: '🇬🇭' },
  { nom: 'Sénégal', capitale: 'Dakar', continent: 'Afrique', population: '17M', drapeau: '🇸🇳' },
  { nom: 'Australie', capitale: 'Canberra', continent: 'Océanie', population: '26M', drapeau: '🇦🇺' },
  { nom: 'Nouvelle-Zélande', capitale: 'Wellington', continent: 'Océanie', population: '5M', drapeau: '🇳🇿' },
  { nom: 'Russie', capitale: 'Moscou', continent: 'Europe', population: '145M', drapeau: '🇷🇺' },
  { nom: 'Ukraine', capitale: 'Kyiv', continent: 'Europe', population: '44M', drapeau: '🇺🇦' },
  { nom: 'Roumanie', capitale: 'Bucarest', continent: 'Europe', population: '19M', drapeau: '🇷🇴' },
  { nom: 'Hongrie', capitale: 'Budapest', continent: 'Europe', population: '10M', drapeau: '🇭🇺' },
]

const CONTINENTS = ['Tous', 'Europe', 'Amérique', 'Asie', 'Afrique', 'Océanie']

// ─── État réactif ─────────────────────────────────────────────────────────────

const recherche = ref('')
const pageCourante = ref(1)
const continentFiltre = ref('Tous')
const parPage = 8

// ─── Computed ─────────────────────────────────────────────────────────────────

const paysFiltres = computed(() => {
  let liste = pays

  if (continentFiltre.value !== 'Tous') {
    liste = liste.filter((p) => p.continent === continentFiltre.value)
  }

  if (recherche.value.trim()) {
    const terme = recherche.value.toLowerCase().trim()
    liste = liste.filter(
      (p) =>
        p.nom.toLowerCase().includes(terme) ||
        p.capitale.toLowerCase().includes(terme)
    )
  }

  return liste
})

const totalPages = computed(() => Math.ceil(paysFiltres.value.length / parPage))

const paysPage = computed(() => {
  const debut = (pageCourante.value - 1) * parPage
  const fin = debut + parPage
  return paysFiltres.value.slice(debut, fin)
})

const infoDebut = computed(() => (pageCourante.value - 1) * parPage + 1)
const infoFin = computed(() =>
  Math.min(pageCourante.value * parPage, paysFiltres.value.length)
)

const numerosPages = computed(() => {
  const total = totalPages.value
  const courante = pageCourante.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pagesSet = new Set([1, total])

  for (let i = Math.max(2, courante - 1); i <= Math.min(total - 1, courante + 1); i++) {
    pagesSet.add(i)
  }

  const triees = [...pagesSet].sort((a, b) => a - b)
  const resultat = []

  for (let i = 0; i < triees.length; i++) {
    if (i > 0 && triees[i] - triees[i - 1] > 1) {
      resultat.push('...')
    }
    resultat.push(triees[i])
  }

  return resultat
})

// ─── Watch ────────────────────────────────────────────────────────────────────

watch([recherche, continentFiltre], () => {
  pageCourante.value = 1
})

// ─── Navigation ───────────────────────────────────────────────────────────────

function allerPage(n) {
  if (typeof n === 'number' && n >= 1 && n <= totalPages.value) {
    pageCourante.value = n
  }
}

function precedent() {
  if (pageCourante.value > 1) pageCourante.value--
}

function suivant() {
  if (pageCourante.value < totalPages.value) pageCourante.value++
}

function couleurContinent(continent) {
  const couleurs = {
    Europe: '#3b82f6',
    Amérique: '#10b981',
    Asie: '#f59e0b',
    Afrique: '#f97316',
    Océanie: '#8b5cf6',
  }
  return couleurs[continent] || '#94a3b8'
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="pagination-container">

      <!-- Barre de contrôles -->
      <div class="controls-bar">
        <div class="search-wrap">
          <span class="s-icon">🔍</span>
          <input
            v-model="recherche"
            type="text"
            class="s-input"
            placeholder="Rechercher un pays ou capitale..."
          />
          <button v-if="recherche" class="s-clear" @click="recherche = ''">✕</button>
        </div>

        <div class="continent-filters">
          <button
            v-for="c in CONTINENTS"
            :key="c"
            class="continent-btn"
            :class="{ active: continentFiltre === c }"
            @click="continentFiltre = c"
          >
            {{ c }}
          </button>
        </div>
      </div>

      <!-- Infos de résultats -->
      <div class="results-info">
        <div class="info-stats">
          <span v-if="paysFiltres.length > 0">
            Affichage <strong>{{ infoDebut }}–{{ infoFin }}</strong>
            de <strong>{{ paysFiltres.length }}</strong> pays
          </span>
          <span v-else class="no-results">Aucun pays trouvé</span>
        </div>
        <div class="info-page">
          <span v-if="totalPages > 0">
            Page <strong>{{ pageCourante }}</strong> de <strong>{{ totalPages }}</strong>
          </span>
        </div>
      </div>

      <!-- Schéma computed -->
      <div class="computed-schema">
        <div class="cs-item">
          <span class="cs-ref">ref</span>
          <code>recherche</code>
        </div>
        <div class="cs-arrow">+</div>
        <div class="cs-item">
          <span class="cs-ref">ref</span>
          <code>pageCourante</code>
        </div>
        <div class="cs-arrow">→</div>
        <div class="cs-item">
          <span class="cs-computed">computed</span>
          <code>paysFiltres</code>
        </div>
        <div class="cs-arrow">→</div>
        <div class="cs-item">
          <span class="cs-computed">computed</span>
          <code>paysPage</code>
        </div>
        <div class="cs-arrow">→</div>
        <div class="cs-item">
          <span class="cs-template">template</span>
          <code>v-for</code>
        </div>
      </div>

      <!-- Grille de pays -->
      <div v-if="paysPage.length > 0" class="pays-grid">
        <div
          v-for="pays in paysPage"
          :key="pays.nom"
          class="pays-card"
        >
          <div class="pays-drapeau">{{ pays.drapeau }}</div>
          <div class="pays-info">
            <div class="pays-nom">{{ pays.nom }}</div>
            <div class="pays-capitale">🏛️ {{ pays.capitale }}</div>
            <div class="pays-population">👥 {{ pays.population }}</div>
          </div>
          <div
            class="pays-continent"
            :style="{ background: couleurContinent(pays.continent) + '20', color: couleurContinent(pays.continent) }"
          >
            {{ pays.continent }}
          </div>
        </div>
      </div>

      <!-- Aucun résultat -->
      <div v-else class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>Aucun pays ne correspond à "<strong>{{ recherche }}</strong>"</p>
        <button class="btn-reset" @click="recherche = ''; continentFiltre = 'Tous'">
          Réinitialiser les filtres
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="pagination">

        <!-- Première page -->
        <button
          class="page-btn nav-btn"
          :disabled="pageCourante === 1"
          @click="allerPage(1)"
          title="Première page"
        >
          ⏮
        </button>

        <!-- Précédent -->
        <button
          class="page-btn nav-btn"
          :disabled="pageCourante === 1"
          @click="precedent"
        >
          ‹ Préc.
        </button>

        <!-- Numéros de page -->
        <template v-for="num in numerosPages" :key="typeof num === 'number' ? num : 'ellipsis-' + num">
          <span v-if="num === '...'" class="page-ellipsis">…</span>
          <button
            v-else
            class="page-btn"
            :class="{ active: num === pageCourante }"
            @click="allerPage(num)"
          >
            {{ num }}
          </button>
        </template>

        <!-- Suivant -->
        <button
          class="page-btn nav-btn"
          :disabled="pageCourante === totalPages"
          @click="suivant"
        >
          Suiv. ›
        </button>

        <!-- Dernière page -->
        <button
          class="page-btn nav-btn"
          :disabled="pageCourante === totalPages"
          @click="allerPage(totalPages)"
          title="Dernière page"
        >
          ⏭
        </button>

      </div>

      <!-- Slice debug info -->
      <div class="slice-debug">
        <code>
          paysFiltres.slice(
          {{ (pageCourante - 1) * parPage }},
          {{ Math.min(pageCourante * parPage, paysFiltres.length) }}
          ) → {{ paysPage.length }} éléments
        </code>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.pagination-container {
  font-family: system-ui, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Contrôles */
.controls-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: flex-start;
}
.search-wrap {
  display: flex;
  align-items: center;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px 12px;
  flex: 1;
  min-width: 200px;
  transition: border-color 0.2s;
}
.search-wrap:focus-within {
  border-color: #3b82f6;
}
.s-icon {
  margin-right: 8px;
  font-size: 1rem;
  flex-shrink: 0;
}
.s-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.9rem;
  color: #1e293b;
  background: transparent;
}
.s-input::placeholder { color: #94a3b8; }
.s-clear {
  background: #e2e8f0;
  border: none;
  color: #64748b;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 0.7rem;
  flex-shrink: 0;
}
.s-clear:hover { background: #cbd5e1; }

.continent-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.continent-btn {
  padding: 6px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  background: white;
  color: #64748b;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}
.continent-btn:hover {
  border-color: #93c5fd;
  color: #1d4ed8;
}
.continent-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

/* Infos résultats */
.results-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #64748b;
  padding: 0 2px;
}
.results-info strong {
  color: #1e293b;
}
.no-results {
  color: #f59e0b;
}

/* Schéma computed */
.computed-schema {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: #fafafa;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  flex-wrap: wrap;
  font-size: 0.75rem;
}
.cs-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.cs-item code {
  font-size: 0.72rem;
  color: #475569;
}
.cs-ref {
  background: #dbeafe;
  color: #1d4ed8;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 700;
  font-size: 0.65rem;
  font-family: monospace;
}
.cs-computed {
  background: #f3e8ff;
  color: #7c3aed;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 700;
  font-size: 0.65rem;
  font-family: monospace;
}
.cs-template {
  background: #dcfce7;
  color: #16a34a;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 700;
  font-size: 0.65rem;
  font-family: monospace;
}
.cs-arrow {
  color: #94a3b8;
  font-weight: 700;
  font-size: 0.9rem;
}

/* Grille pays */
.pays-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
}
.pays-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
}
.pays-card:hover {
  border-color: #93c5fd;
  box-shadow: 0 3px 10px rgba(59, 130, 246, 0.1);
  transform: translateY(-2px);
}
.pays-drapeau {
  font-size: 2rem;
  flex-shrink: 0;
  line-height: 1;
}
.pays-info {
  flex: 1;
  min-width: 0;
}
.pays-nom {
  font-weight: 700;
  font-size: 0.95rem;
  color: #1e293b;
  margin-bottom: 3px;
}
.pays-capitale,
.pays-population {
  font-size: 0.75rem;
  color: #64748b;
  margin-bottom: 2px;
}
.pays-continent {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
  align-self: flex-start;
}

/* État vide */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
}
.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}
.empty-state p {
  color: #64748b;
  margin-bottom: 16px;
}
.btn-reset {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 8px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
}
.btn-reset:hover {
  background: #2563eb;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
  padding: 4px 0;
}
.page-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  color: #475569;
  font-size: 0.875rem;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.page-btn:hover:not(:disabled) {
  border-color: #93c5fd;
  background: #eff6ff;
  color: #1d4ed8;
}
.page-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
  font-weight: 700;
}
.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.page-btn.nav-btn {
  font-size: 0.8rem;
  padding: 0 12px;
}
.page-ellipsis {
  width: 28px;
  text-align: center;
  color: #94a3b8;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Debug slice */
.slice-debug {
  text-align: center;
  padding: 6px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}
.slice-debug code {
  font-size: 0.75rem;
  color: #7c3aed;
}
</style>
