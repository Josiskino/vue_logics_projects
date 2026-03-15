<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 17,
  titre: 'Dashboard RH — Filtres, tri et statistiques',
  niveau: 5,
  concepts: ['computed enchaîné', 'filtres combinés', 'tri dynamique', 'statistiques réactives', 'Intl.NumberFormat'],
}

const enonce = `
<p>Vous développez le tableau de bord RH d'une entreprise. Vous disposez de <strong>15 employés</strong> (données codées en dur).</p>
<p><strong>Fonctionnalités à implémenter :</strong></p>
<ul>
  <li><strong>Filtres combinés</strong> : par département, par statut, et recherche textuelle sur le nom ou le poste</li>
  <li><strong>Tri</strong> : par nom, salaire ou date d'embauche (ascendant/descendant)</li>
  <li><strong>Cartes statistiques</strong> reflétant toujours les données <em>filtrées</em> : total affiché, salaire moyen, répartition par statut</li>
  <li><strong>Tableau</strong> avec toutes les informations, salaires formatés (ex: 45 000 €) et ancienneté calculée</li>
  <li>Bouton <strong>Exporter</strong> qui affiche les données filtrées dans la console</li>
</ul>
<p>L'objectif principal est de maîtriser l'<strong>enchaînement de <code>.filter()</code> et <code>.sort()</code> dans un seul <code>computed</code></strong>, et de dériver les statistiques depuis ce même computed.</p>
`

const savoir = [
  {
    titre: 'Enchaîner filter() et sort() dans un computed',
    texte: '<p>Un seul <code>computed</code> peut cumuler plusieurs filtres puis un tri. Chaque <code>.filter()</code> retourne un nouveau tableau, ce qui permet de chaîner.</p>',
    code: `const resultat = computed(() => {
  return employes
    .filter(e => !filtreDept.value || e.departement === filtreDept.value)
    .filter(e => !filtreStatut.value || e.statut === filtreStatut.value)
    .filter(e => e.nom.toLowerCase().includes(recherche.value.toLowerCase()))
    .sort((a, b) => {
      if (tri.value === 'nom') return a.nom.localeCompare(b.nom)
      if (tri.value === 'salaire') return a.salaire - b.salaire
      return 0
    })
})`,
  },
  {
    titre: 'Statistiques dérivées depuis les données filtrées',
    texte: '<p>Calculez toujours vos stats depuis <code>employes_filtres.value</code> — jamais depuis la liste complète — pour que les cartes reflètent les filtres actifs.</p>',
    code: `const salaireMoyen = computed(() => {
  const liste = employes_filtres.value
  if (!liste.length) return 0
  const total = liste.reduce((s, e) => s + e.salaire, 0)
  return Math.round(total / liste.length)
})`,
  },
  {
    titre: 'Calcul d\'ancienneté et formatage de nombres',
    texte: '<p>Convertissez la date d\'embauche en ancienneté lisible. Utilisez <code>Intl.NumberFormat</code> pour les salaires.</p>',
    code: `function anciennete(dateStr) {
  const now = new Date()
  const debut = new Date(dateStr)
  const moisTotal =
    (now.getFullYear() - debut.getFullYear()) * 12 +
    (now.getMonth() - debut.getMonth())
  const ans = Math.floor(moisTotal / 12)
  const mois = moisTotal % 12
  return ans > 0 ? \`\${ans} ans, \${mois} mois\` : \`\${mois} mois\`
}

const formatSalaire = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)`,
  },
]

const indices = [
  `<strong>Indice 1 :</strong> Un seul computed <code>employes_filtres</code> enchaîne tout : filtre par département + statut + recherche, puis trie selon le critère choisi.
   Gérez le sens du tri avec un ref <code>sensTriAsc</code> (booléen) : multipliez le résultat du sort par <code>sensTriAsc.value ? 1 : -1</code>.`,
  `<strong>Indice 2 :</strong> Les stats se calculent <em>depuis</em> <code>employes_filtres.value</code> (pas depuis la liste complète).
   Exemple : <code>const stats = computed(() => ({ total: employes_filtres.value.length, actifs: employes_filtres.value.filter(e => e.statut === 'Actif').length }))</code>.`,
  `<strong>Indice 3 :</strong> Pour l'ancienneté :
   <code>const moisTotal = (now.getFullYear() - embauche.getFullYear()) * 12 + (now.getMonth() - embauche.getMonth())</code>
   Divisez par 12 pour les années (<code>Math.floor</code>) et modulo 12 pour les mois restants.`,
]

// --- Données ---

const employes = [
  { id: 1,  prenom: 'Alice',    nom: 'Martin',    departement: 'IT',        poste: 'Développeuse Full-Stack',  salaire: 52000, dateEmbauche: '2019-03-15', statut: 'Actif' },
  { id: 2,  prenom: 'Bruno',    nom: 'Lefebvre',  departement: 'IT',        poste: 'DevOps Engineer',          salaire: 58000, dateEmbauche: '2020-07-01', statut: 'Télétravail' },
  { id: 3,  prenom: 'Chloé',    nom: 'Durand',    departement: 'RH',        poste: 'Responsable RH',           salaire: 46000, dateEmbauche: '2017-11-20', statut: 'Actif' },
  { id: 4,  prenom: 'David',    nom: 'Moreau',    departement: 'Finance',   poste: 'Contrôleur de gestion',    salaire: 54000, dateEmbauche: '2021-01-10', statut: 'Actif' },
  { id: 5,  prenom: 'Emma',     nom: 'Bernard',   departement: 'Marketing', poste: 'Chef de projet digital',   salaire: 44000, dateEmbauche: '2018-06-03', statut: 'Congé' },
  { id: 6,  prenom: 'François', nom: 'Petit',     departement: 'IT',        poste: 'Architecte Cloud',         salaire: 65000, dateEmbauche: '2016-09-12', statut: 'Actif' },
  { id: 7,  prenom: 'Gabrielle',nom: 'Roux',      departement: 'RH',        poste: 'Chargée de recrutement',   salaire: 38000, dateEmbauche: '2022-04-18', statut: 'Actif' },
  { id: 8,  prenom: 'Hugo',     nom: 'Simon',     departement: 'Marketing', poste: 'Graphiste UI/UX',          salaire: 41000, dateEmbauche: '2020-11-25', statut: 'Télétravail' },
  { id: 9,  prenom: 'Inès',     nom: 'Laurent',   departement: 'Finance',   poste: 'Analyste financière',      salaire: 49000, dateEmbauche: '2019-08-07', statut: 'Actif' },
  { id: 10, prenom: 'Julien',   nom: 'Michel',    departement: 'IT',        poste: 'Développeur Mobile',       salaire: 50000, dateEmbauche: '2021-05-14', statut: 'Actif' },
  { id: 11, prenom: 'Karine',   nom: 'Leroy',     departement: 'Marketing', poste: 'Responsable SEO',          salaire: 43000, dateEmbauche: '2023-02-01', statut: 'Actif' },
  { id: 12, prenom: 'Luc',      nom: 'Fontaine',  departement: 'Finance',   poste: 'Directeur financier',      salaire: 78000, dateEmbauche: '2015-04-22', statut: 'Actif' },
  { id: 13, prenom: 'Marie',    nom: 'Girard',    departement: 'RH',        poste: 'Directrice RH',            salaire: 68000, dateEmbauche: '2014-10-30', statut: 'Congé' },
  { id: 14, prenom: 'Nicolas',  nom: 'Bonnet',    departement: 'IT',        poste: 'Data Scientist',           salaire: 60000, dateEmbauche: '2022-09-05', statut: 'Télétravail' },
  { id: 15, prenom: 'Océane',   nom: 'Chevalier', departement: 'Marketing', poste: 'Content Manager',          salaire: 39000, dateEmbauche: '2023-07-17', statut: 'Actif' },
]

const departements = ['IT', 'RH', 'Marketing', 'Finance']
const statuts = ['Actif', 'Congé', 'Télétravail']
const optionsTri = [
  { valeur: 'nom', label: 'Nom' },
  { valeur: 'salaire', label: 'Salaire' },
  { valeur: 'dateEmbauche', label: 'Date d\'embauche' },
]

const filtreDept = ref('')
const filtreStatut = ref('')
const recherche = ref('')
const triChoisi = ref('nom')
const sensTriAsc = ref(true)

// --- Zone de travail étudiant ---

const employes_filtres = computed(() => {
  return employes
    .filter(e => !filtreDept.value || e.departement === filtreDept.value)
    .filter(e => !filtreStatut.value || e.statut === filtreStatut.value)
    .filter(e => {
      const q = recherche.value.toLowerCase()
      return !q || `${e.prenom} ${e.nom}`.toLowerCase().includes(q) || e.poste.toLowerCase().includes(q)
    })
    .sort((a, b) => {
      let diff = 0
      if (triChoisi.value === 'nom') {
        diff = `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`)
      } else if (triChoisi.value === 'salaire') {
        diff = a.salaire - b.salaire
      } else if (triChoisi.value === 'dateEmbauche') {
        diff = new Date(a.dateEmbauche) - new Date(b.dateEmbauche)
      }
      return sensTriAsc.value ? diff : -diff
    })
})

const stats = computed(() => {
  const liste = employes_filtres.value
  const total = liste.length
  const salaireMoyen = total
    ? Math.round(liste.reduce((s, e) => s + e.salaire, 0) / total)
    : 0
  const actifs = liste.filter(e => e.statut === 'Actif').length
  const conge = liste.filter(e => e.statut === 'Congé').length
  const teletravail = liste.filter(e => e.statut === 'Télétravail').length
  return { total, salaireMoyen, actifs, conge, teletravail }
})

function anciennete(dateStr) {
  const now = new Date()
  const embauche = new Date(dateStr)
  const moisTotal =
    (now.getFullYear() - embauche.getFullYear()) * 12 +
    (now.getMonth() - embauche.getMonth())
  const ans = Math.floor(moisTotal / 12)
  const mois = moisTotal % 12
  if (ans === 0) return `${mois} mois`
  return `${ans} an${ans > 1 ? 's' : ''}, ${mois} mois`
}

const formatSalaire = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

function toggleSens() {
  sensTriAsc.value = !sensTriAsc.value
}

function exporter() {
  console.log('Données exportées :', JSON.parse(JSON.stringify(employes_filtres.value)))
  alert(`${stats.value.total} employé(s) exporté(s) — voir la console.`)
}

const statutClass = {
  'Actif': 'badge-actif',
  'Congé': 'badge-conge',
  'Télétravail': 'badge-tele',
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <div class="rh-dashboard">

      <!-- Barre de filtres -->
      <div class="filtres-bar">
        <input
          v-model="recherche"
          type="search"
          placeholder="Rechercher un nom ou poste..."
          class="input-search"
        />

        <select v-model="filtreDept" class="select-filtre">
          <option value="">Tous les départements</option>
          <option v-for="d in departements" :key="d" :value="d">{{ d }}</option>
        </select>

        <select v-model="filtreStatut" class="select-filtre">
          <option value="">Tous les statuts</option>
          <option v-for="s in statuts" :key="s" :value="s">{{ s }}</option>
        </select>

        <div class="tri-group">
          <select v-model="triChoisi" class="select-filtre">
            <option v-for="o in optionsTri" :key="o.valeur" :value="o.valeur">{{ o.label }}</option>
          </select>
          <button class="btn-sens" @click="toggleSens" :title="sensTriAsc ? 'Croissant' : 'Décroissant'">
            {{ sensTriAsc ? '↑' : '↓' }}
          </button>
        </div>

        <button class="btn-export" @click="exporter">Exporter</button>
      </div>

      <!-- Cartes statistiques -->
      <div class="stats-grid">
        <div class="stat-card stat-total">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">Employé{{ stats.total > 1 ? 's' : '' }} affiché{{ stats.total > 1 ? 's' : '' }}</div>
        </div>
        <div class="stat-card stat-salaire">
          <div class="stat-value">{{ formatSalaire(stats.salaireMoyen) }}</div>
          <div class="stat-label">Salaire moyen</div>
        </div>
        <div class="stat-card stat-actif">
          <div class="stat-value">{{ stats.actifs }}</div>
          <div class="stat-label">Actifs</div>
        </div>
        <div class="stat-card stat-tele">
          <div class="stat-value">{{ stats.teletravail }}</div>
          <div class="stat-label">Télétravail</div>
        </div>
        <div class="stat-card stat-conge">
          <div class="stat-value">{{ stats.conge }}</div>
          <div class="stat-label">En congé</div>
        </div>
      </div>

      <!-- Tableau -->
      <div class="table-wrapper">
        <table v-if="employes_filtres.length" class="rh-table">
          <thead>
            <tr>
              <th>Employé</th>
              <th>Département</th>
              <th>Poste</th>
              <th>Statut</th>
              <th>Salaire</th>
              <th>Embauche</th>
              <th>Ancienneté</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in employes_filtres" :key="emp.id">
              <td class="td-nom">
                <div class="avatar">{{ emp.prenom[0] }}{{ emp.nom[0] }}</div>
                <div>
                  <div class="nom-complet">{{ emp.prenom }} {{ emp.nom }}</div>
                </div>
              </td>
              <td><span class="dept-tag">{{ emp.departement }}</span></td>
              <td class="td-poste">{{ emp.poste }}</td>
              <td><span class="badge" :class="statutClass[emp.statut]">{{ emp.statut }}</span></td>
              <td class="td-salaire">{{ formatSalaire(emp.salaire) }}</td>
              <td class="td-date">{{ formatDate(emp.dateEmbauche) }}</td>
              <td class="td-anc">{{ anciennete(emp.dateEmbauche) }}</td>
            </tr>
          </tbody>
        </table>
        <div v-else class="vide">Aucun employé ne correspond aux filtres sélectionnés.</div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.rh-dashboard {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Filtres */
.filtres-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.85rem 1rem;
}

.input-search {
  flex: 1;
  min-width: 180px;
  padding: 0.45rem 0.75rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.9rem;
  font-family: inherit;
}

.select-filtre {
  padding: 0.45rem 0.65rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.88rem;
  font-family: inherit;
  background: #fff;
  cursor: pointer;
}

.input-search:focus,
.select-filtre:focus {
  outline: none;
  border-color: #6366f1;
}

.tri-group {
  display: flex;
  gap: 0.3rem;
}

.btn-sens {
  padding: 0.45rem 0.65rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  background: #fff;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.15s;
}

.btn-sens:hover {
  background: #f1f5f9;
}

.btn-export {
  padding: 0.45rem 1rem;
  background: #0f172a;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
  transition: background 0.15s;
}

.btn-export:hover {
  background: #1e293b;
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.85rem;
}

@media (max-width: 900px) {
  .stats-grid { grid-template-columns: repeat(3, 1fr); }
}

.stat-card {
  border-radius: 10px;
  padding: 1rem 1.1rem;
  text-align: center;
  border: 1.5px solid;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
  margin-bottom: 0.3rem;
}

.stat-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.75;
}

.stat-total   { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }
.stat-salaire { background: #faf5ff; border-color: #e9d5ff; color: #6b21a8; }
.stat-actif   { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.stat-tele    { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }
.stat-conge   { background: #fff7ed; border-color: #fed7aa; color: #9a3412; }

/* Table */
.table-wrapper {
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.rh-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.rh-table thead tr {
  background: #f8fafc;
  border-bottom: 1.5px solid #e2e8f0;
}

.rh-table th {
  padding: 0.7rem 1rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  white-space: nowrap;
}

.rh-table tbody tr {
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.12s;
}

.rh-table tbody tr:last-child { border-bottom: none; }
.rh-table tbody tr:hover { background: #fafafa; }

.rh-table td {
  padding: 0.65rem 1rem;
  vertical-align: middle;
}

.td-nom {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  white-space: nowrap;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #6366f1;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nom-complet { font-weight: 600; color: #1e293b; }
.td-poste { color: #475569; max-width: 180px; }
.td-salaire { font-weight: 700; color: #1e293b; white-space: nowrap; }
.td-date, .td-anc { color: #64748b; white-space: nowrap; font-size: 0.82rem; }

.badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.73rem;
  font-weight: 700;
  white-space: nowrap;
}

.badge-actif  { background: #dcfce7; color: #166534; }
.badge-conge  { background: #ffedd5; color: #9a3412; }
.badge-tele   { background: #dbeafe; color: #1e40af; }

.dept-tag {
  display: inline-block;
  padding: 0.18rem 0.5rem;
  border-radius: 5px;
  background: #f1f5f9;
  color: #334155;
  font-size: 0.78rem;
  font-weight: 600;
}

.vide {
  padding: 2.5rem;
  text-align: center;
  color: #94a3b8;
  font-style: italic;
}
</style>
