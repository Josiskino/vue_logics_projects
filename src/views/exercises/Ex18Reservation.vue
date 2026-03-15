<script setup>
import { ref, computed, reactive } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 18,
  titre: 'Système de réservation de salles',
  niveau: 5,
  concepts: ['détection de conflits', 'logique métier temporelle', 'validation avancée', 'state management'],
}

const enonce = `
<p>Développez un système de réservation de salles de réunion pour une entreprise.</p>
<p><strong>3 salles disponibles :</strong> Salle A (6 pers.), Salle B (12 pers.), Salle C (4 pers.)</p>
<p><strong>Formulaire de réservation</strong> : date, heure de début, heure de fin, salle, nom de l'organisateur, nombre de participants, description.</p>
<p><strong>Règles métier à implémenter :</strong></p>
<ul>
  <li>Impossible de réserver dans le passé</li>
  <li>L'heure de fin doit être après l'heure de début</li>
  <li>Durée minimale : 30 minutes — maximale : 4 heures</li>
  <li><strong>Détection de conflits</strong> : une salle ne peut avoir deux réservations qui se chevauchent</li>
  <li>Le nombre de participants ne peut pas dépasser la capacité de la salle</li>
  <li>Afficher clairement quel créneau existant est en conflit</li>
</ul>
<p>Les réservations sont affichées dans une <strong>vue par salle</strong>, style planning. L'annulation d'une réservation est possible.</p>
`

const savoir = [
  {
    titre: 'Algorithme de détection de chevauchement',
    texte: '<p>Deux créneaux se chevauchent si et seulement si : le premier commence avant que le second se termine, <em>et</em> le premier se termine après que le second commence.</p>',
    code: `function seChevauchent(debut1, fin1, debut2, fin2) {
  // Les chaînes 'HH:MM' se comparent alphabétiquement pour la même date
  return debut1 < fin2 && fin1 > debut2
}

// Exemple :
// 09:00 - 11:00 vs 10:30 - 12:00
// '09:00' < '12:00' ✓  ET  '11:00' > '10:30' ✓  → CONFLIT`,
  },
  {
    titre: 'Vérifier les conflits pour une nouvelle réservation',
    texte: '<p>Filtrez les réservations de la même salle ET du même jour, puis vérifiez si l\'une d\'elles chevauche le nouveau créneau.</p>',
    code: `function trouverConflits(nouvRes) {
  return reservations.value.filter(r =>
    r.salle === nouvRes.salle &&
    r.date === nouvRes.date &&
    seChevauchent(nouvRes.debut, nouvRes.fin, r.debut, r.fin)
  )
}`,
  },
  {
    titre: 'Convertir HH:MM en minutes pour valider la durée',
    texte: '<p>Pour comparer des durées (min 30 min, max 4h), convertissez les heures en minutes totales.</p>',
    code: `function enMinutes(heureStr) {
  const [h, m] = heureStr.split(':').map(Number)
  return h * 60 + m
}

const duree = enMinutes(form.fin) - enMinutes(form.debut)
if (duree < 30) erreur = 'Durée minimale : 30 minutes'
if (duree > 240) erreur = 'Durée maximale : 4 heures'`,
  },
]

const indices = [
  `<strong>Indice 1 :</strong> Pour détecter un conflit entre deux créneaux :<br>
   <code>function seChevauchent(debut1, fin1, debut2, fin2) { return debut1 &lt; fin2 &amp;&amp; fin1 &gt; debut2 }</code><br>
   La comparaison alphabétique fonctionne directement sur les chaînes 'HH:MM' du moment que le format est identique.`,
  `<strong>Indice 2 :</strong> Pour vérifier un nouveau créneau :<br>
   <code>reservations.value.filter(r => r.salle === nouvelleSalle &amp;&amp; r.date === nouvelleDate).some(r => seChevauchent(nouveauDebut, nouvelleFin, r.debut, r.fin))</code><br>
   Pensez à exclure la réservation elle-même si vous éditez (comparez les <code>id</code>).`,
  `<strong>Indice 3 :</strong> Pour la durée min/max : convertissez HH:MM en minutes totales avec
   <code>const [h, m] = heure.split(':').map(Number); const minutes = h * 60 + m</code>, puis calculez la différence.
   30 min → 30, 4h → 240.`,
]

// --- Données ---

const salles = [
  { id: 'A', nom: 'Salle A', capacite: 6,  couleur: '#6366f1' },
  { id: 'B', nom: 'Salle B', capacite: 12, couleur: '#0ea5e9' },
  { id: 'C', nom: 'Salle C', capacite: 4,  couleur: '#f59e0b' },
]

const aujourd = new Date().toISOString().slice(0, 10)
const demain  = new Date(Date.now() + 86400000).toISOString().slice(0, 10)

const reservations = ref([
  { id: 1, salle: 'A', date: aujourd, debut: '09:00', fin: '10:30', organisateur: 'Alice Martin',    participants: 4, description: 'Réunion de sprint' },
  { id: 2, salle: 'B', date: aujourd, debut: '14:00', fin: '16:00', organisateur: 'Bruno Lefebvre',  participants: 8, description: 'Présentation client' },
  { id: 3, salle: 'A', date: demain,  debut: '10:00', fin: '11:00', organisateur: 'Chloé Durand',    participants: 3, description: 'Entretien candidat' },
  { id: 4, salle: 'C', date: aujourd, debut: '11:00', fin: '12:00', organisateur: 'David Moreau',    participants: 2, description: 'Point de suivi' },
])

// Formulaire
const form = reactive({
  salle: 'A',
  date: aujourd,
  debut: '09:00',
  fin: '10:00',
  organisateur: '',
  participants: 1,
  description: '',
})

const erreurs = ref([])
const conflits = ref([])
const succesMessage = ref('')

// --- Zone de travail étudiant ---

function enMinutes(heureStr) {
  const [h, m] = heureStr.split(':').map(Number)
  return h * 60 + m
}

function seChevauchent(debut1, fin1, debut2, fin2) {
  return debut1 < fin2 && fin1 > debut2
}

function trouverConflits(candidat) {
  return reservations.value.filter(r =>
    r.salle === candidat.salle &&
    r.date  === candidat.date  &&
    seChevauchent(candidat.debut, candidat.fin, r.debut, r.fin)
  )
}

function valider() {
  const e = []
  conflits.value = []

  const now = new Date()
  const dateChoisie = new Date(`${form.date}T${form.debut}`)

  if (!form.organisateur.trim()) e.push('Le nom de l\'organisateur est requis.')
  if (!form.description.trim()) e.push('La description est requise.')

  if (dateChoisie < now) e.push('Impossible de réserver dans le passé.')

  const duree = enMinutes(form.fin) - enMinutes(form.debut)
  if (duree <= 0) {
    e.push('L\'heure de fin doit être après l\'heure de début.')
  } else if (duree < 30) {
    e.push('La durée minimale est de 30 minutes.')
  } else if (duree > 240) {
    e.push('La durée maximale est de 4 heures.')
  }

  const salle = salles.find(s => s.id === form.salle)
  if (form.participants < 1) e.push('Le nombre de participants doit être au moins 1.')
  if (salle && form.participants > salle.capacite) {
    e.push(`La ${salle.nom} a une capacité maximale de ${salle.capacite} personnes.`)
  }

  const cs = trouverConflits(form)
  if (cs.length > 0) {
    conflits.value = cs
    e.push(`Conflit avec ${cs.length} réservation(s) existante(s) sur ce créneau.`)
  }

  return e
}

let nextId = 10

function ajouter() {
  succesMessage.value = ''
  const e = valider()
  erreurs.value = e
  if (e.length > 0) return

  reservations.value.push({
    id: nextId++,
    salle: form.salle,
    date: form.date,
    debut: form.debut,
    fin: form.fin,
    organisateur: form.organisateur.trim(),
    participants: Number(form.participants),
    description: form.description.trim(),
  })

  succesMessage.value = `Réservation créée : ${form.salle === 'A' ? 'Salle A' : form.salle === 'B' ? 'Salle B' : 'Salle C'} le ${formatDate(form.date)} de ${form.debut} à ${form.fin}.`
  erreurs.value = []
  conflits.value = []
  form.organisateur = ''
  form.description = ''
  form.participants = 1
}

function annuler(id) {
  reservations.value = reservations.value.filter(r => r.id !== id)
}

const datesFiltreOptions = computed(() => {
  const dates = [...new Set(reservations.value.map(r => r.date))].sort()
  if (!dates.includes(aujourd)) dates.unshift(aujourd)
  if (!dates.includes(demain))  dates.push(demain)
  return dates
})

const dateFiltreActive = ref(aujourd)

function reservationsDeLaSalle(salleId) {
  return reservations.value
    .filter(r => r.salle === salleId && r.date === dateFiltreActive.value)
    .sort((a, b) => a.debut.localeCompare(b.debut))
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00').toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

function dureeLabel(debut, fin) {
  const d = enMinutes(fin) - enMinutes(debut)
  const h = Math.floor(d / 60)
  const m = d % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h}h`
  return `${h}h${String(m).padStart(2, '0')}`
}

function isConflict(r) {
  return conflits.value.some(c => c.id === r.id)
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <div class="resa-app">

      <!-- Formulaire -->
      <div class="resa-form-card">
        <h2 class="card-title">Nouvelle réservation</h2>

        <div class="form-grid">
          <div class="form-group">
            <label>Salle</label>
            <select v-model="form.salle" class="input">
              <option v-for="s in salles" :key="s.id" :value="s.id">
                {{ s.nom }} ({{ s.capacite }} pers. max)
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Date</label>
            <input v-model="form.date" type="date" class="input" />
          </div>

          <div class="form-group">
            <label>Début</label>
            <input v-model="form.debut" type="time" class="input" step="900" />
          </div>

          <div class="form-group">
            <label>Fin</label>
            <input v-model="form.fin" type="time" class="input" step="900" />
          </div>

          <div class="form-group">
            <label>Organisateur</label>
            <input v-model="form.organisateur" type="text" placeholder="Prénom Nom" class="input" />
          </div>

          <div class="form-group">
            <label>Participants</label>
            <input v-model.number="form.participants" type="number" min="1" class="input" />
          </div>

          <div class="form-group form-group--full">
            <label>Description</label>
            <input v-model="form.description" type="text" placeholder="Objet de la réunion..." class="input" />
          </div>
        </div>

        <!-- Erreurs -->
        <div v-if="erreurs.length" class="alert alert-error">
          <ul>
            <li v-for="(e, i) in erreurs" :key="i">{{ e }}</li>
          </ul>
        </div>

        <!-- Conflits détaillés -->
        <div v-if="conflits.length" class="alert alert-conflit">
          <strong>Créneaux en conflit :</strong>
          <div v-for="c in conflits" :key="c.id" class="conflit-item">
            {{ c.debut }} – {{ c.fin }} · {{ c.organisateur }} · « {{ c.description }} »
          </div>
        </div>

        <!-- Succès -->
        <div v-if="succesMessage" class="alert alert-success">
          {{ succesMessage }}
        </div>

        <button class="btn-reserver" @click="ajouter">Réserver</button>
      </div>

      <!-- Planning par salle -->
      <div class="planning">
        <div class="planning-header">
          <h2 class="card-title">Planning des salles</h2>
          <div class="date-tabs">
            <button
              v-for="d in datesFiltreOptions"
              :key="d"
              class="date-tab"
              :class="{ active: dateFiltreActive === d }"
              @click="dateFiltreActive = d"
            >
              {{ new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) }}
            </button>
          </div>
        </div>

        <p class="planning-date-label">{{ formatDate(dateFiltreActive) }}</p>

        <div class="salles-grid">
          <div v-for="salle in salles" :key="salle.id" class="salle-col">
            <div class="salle-header" :style="{ borderColor: salle.couleur, color: salle.couleur }">
              <span class="salle-nom">{{ salle.nom }}</span>
              <span class="salle-cap">{{ salle.capacite }} pers.</span>
            </div>

            <div class="resa-list">
              <div
                v-for="r in reservationsDeLaSalle(salle.id)"
                :key="r.id"
                class="resa-item"
                :class="{ 'resa-conflict': isConflict(r) }"
                :style="{ borderLeftColor: salle.couleur }"
              >
                <div class="resa-time">{{ r.debut }} – {{ r.fin }} <span class="duree">({{ dureeLabel(r.debut, r.fin) }})</span></div>
                <div class="resa-organisateur">{{ r.organisateur }}</div>
                <div class="resa-desc">{{ r.description }}</div>
                <div class="resa-footer">
                  <span class="resa-part">👥 {{ r.participants }}</span>
                  <button class="btn-annuler" @click="annuler(r.id)">Annuler</button>
                </div>
              </div>

              <div v-if="reservationsDeLaSalle(salle.id).length === 0" class="salle-vide">
                Aucune réservation
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.resa-app {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.resa-form-card,
.planning {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1.2rem;
}

/* Form grid */
.form-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.85rem;
  margin-bottom: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.form-group--full {
  grid-column: 1 / -1;
}

label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.input {
  padding: 0.5rem 0.7rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.9rem;
  font-family: inherit;
  background: #fff;
  color: #1e293b;
  transition: border-color 0.15s;
}

.input:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.btn-reserver {
  margin-top: 0.5rem;
  padding: 0.65rem 1.6rem;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-reserver:hover { background: #4f46e5; }

/* Alerts */
.alert {
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
}

.alert ul { margin: 0; padding-left: 1.2rem; }
.alert li { margin-bottom: 0.2rem; }

.alert-error   { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; }
.alert-conflit { background: #fff7ed; border: 1px solid #fdba74; color: #9a3412; }
.alert-success { background: #f0fdf4; border: 1px solid #86efac; color: #166534; }

.conflit-item {
  margin-top: 0.4rem;
  padding: 0.3rem 0.5rem;
  background: rgba(0,0,0,0.05);
  border-radius: 5px;
  font-family: monospace;
  font-size: 0.82rem;
}

/* Planning */
.planning-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.date-tabs {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.date-tab {
  padding: 0.35rem 0.8rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}

.date-tab.active {
  background: #6366f1;
  border-color: #6366f1;
  color: #fff;
}

.planning-date-label {
  font-size: 0.85rem;
  color: #94a3b8;
  margin: 0 0 1rem;
  text-transform: capitalize;
}

.salles-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

@media (max-width: 700px) {
  .salles-grid { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr 1fr; }
}

.salle-col {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.salle-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border: 2px solid;
  border-radius: 8px;
  background: #fafafa;
}

.salle-nom { font-weight: 800; font-size: 0.95rem; }
.salle-cap { font-size: 0.75rem; opacity: 0.8; }

.resa-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.resa-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-left: 4px solid;
  border-radius: 0 8px 8px 0;
  padding: 0.65rem 0.8rem;
  transition: background 0.12s;
}

.resa-item:hover { background: #f1f5f9; }

.resa-conflict {
  background: #fff7ed !important;
  border-color: #f59e0b !important;
}

.resa-time {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e293b;
}

.duree {
  font-weight: 400;
  color: #94a3b8;
  font-size: 0.78rem;
}

.resa-organisateur {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  margin: 0.15rem 0;
}

.resa-desc {
  font-size: 0.78rem;
  color: #64748b;
  font-style: italic;
}

.resa-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.4rem;
}

.resa-part { font-size: 0.75rem; color: #94a3b8; }

.btn-annuler {
  padding: 0.18rem 0.55rem;
  background: transparent;
  border: 1px solid #fca5a5;
  color: #ef4444;
  border-radius: 5px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.12s;
}

.btn-annuler:hover { background: #fef2f2; }

.salle-vide {
  padding: 1.5rem 0;
  text-align: center;
  color: #cbd5e1;
  font-size: 0.82rem;
  font-style: italic;
  border: 1.5px dashed #e2e8f0;
  border-radius: 8px;
}
</style>
