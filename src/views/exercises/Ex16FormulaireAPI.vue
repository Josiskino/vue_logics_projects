<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 16,
  titre: 'Formulaire avec soumission API',
  niveau: 4,
  concepts: ['POST fetch', 'async/await', 'états de soumission', 'gestion erreurs serveur'],
}

const enonce = `
<p>Construisez un formulaire de contact complet qui soumet ses données à une API.</p>
<p>Le formulaire doit contenir les champs : <strong>nom</strong>, <strong>email</strong>, <strong>sujet</strong> (liste déroulante),
et <strong>message</strong> (textarea).</p>
<p>Implémentez le <strong>cycle de vie complet d'une soumission</strong> :</p>
<ul>
  <li><strong>Idle</strong> : formulaire normal, bouton actif</li>
  <li><strong>Submitting</strong> : formulaire désactivé, spinner sur le bouton, aucune double soumission possible</li>
  <li><strong>Success</strong> : message vert de confirmation avec récapitulatif des données envoyées, bouton de réinitialisation</li>
  <li><strong>Error</strong> : message rouge d'erreur avec bouton "Réessayer"</li>
</ul>
<p><strong>Validation avant soumission</strong> : tous les champs requis, format email, message d'au moins 20 caractères.</p>
<p>Utilisez <code>https://jsonplaceholder.typicode.com/posts</code> comme endpoint (POST fictif qui renvoie les données soumises).</p>
`

const savoir = [
  {
    titre: 'POST avec fetch',
    texte: '<p>Pour envoyer des données JSON à une API, configurez <code>method</code>, <code>headers</code> et <code>body</code>.</p>',
    code: `const response = await fetch('https://api.example.com/endpoint', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nom: 'Alice', message: 'Bonjour' })
})
const data = await response.json()`,
  },
  {
    titre: 'Gérer les états de soumission',
    texte: '<p>Un seul <code>ref</code> de type chaîne suffit pour piloter tous les états visuels du formulaire via <code>v-if</code>.</p>',
    code: `const etat = ref('idle') // 'idle' | 'submitting' | 'success' | 'error'

async function soumettre() {
  etat.value = 'submitting'
  try {
    await appelAPI()
    etat.value = 'success'
  } catch {
    etat.value = 'error'
  }
}`,
  },
  {
    titre: 'Désactiver le formulaire pendant la soumission',
    texte: '<p>L\'attribut <code>:disabled</code> sur les champs et le bouton empêche toute interaction pendant l\'envoi.</p>',
    code: `<input :disabled="etat === 'submitting'" v-model="form.nom" />
<button :disabled="etat === 'submitting'">
  <span v-if="etat === 'submitting'">Envoi en cours...</span>
  <span v-else>Envoyer</span>
</button>`,
  },
]

const indices = [
  `<strong>Indice 1 :</strong> Créez une fonction <code>valider()</code> qui retourne un objet d'erreurs :
   <code>const erreurs = {}; if (!form.value.nom) erreurs.nom = 'Champ requis'; return erreurs</code>.
   Soumettez seulement si <code>Object.keys(erreurs).length === 0</code>.`,
  `<strong>Indice 2 :</strong> Pour la validation email, utilisez un test regex :
   <code>/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.value.email)</code>.
   Pour la longueur du message : <code>form.value.message.length < 20</code>.`,
  `<strong>Indice 3 :</strong> Dans votre <code>async function soumettre()</code>, enchaînez :
   <code>etat.value = 'submitting'</code> → <code>await fetch(...)</code> dans un try/catch →
   <code>etat.value = 'success'</code> ou <code>'error'</code>.
   Stockez la réponse dans un <code>ref</code> pour l'afficher dans l'état Success.`,
]

// --- Zone de travail étudiant ---

const sujets = ['Question', 'Problème technique', 'Suggestion', 'Autre']

const form = ref({
  nom: '',
  email: '',
  sujet: '',
  message: '',
})

const etat = ref('idle') // 'idle' | 'submitting' | 'success' | 'error'
const erreurs = ref({})
const reponseAPI = ref(null)
const messageErreur = ref('')

function valider() {
  const e = {}
  if (!form.value.nom.trim()) e.nom = 'Le nom est requis'
  if (!form.value.email.trim()) {
    e.email = 'L\'email est requis'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    e.email = 'Format d\'email invalide'
  }
  if (!form.value.sujet) e.sujet = 'Veuillez choisir un sujet'
  if (!form.value.message.trim()) {
    e.message = 'Le message est requis'
  } else if (form.value.message.trim().length < 20) {
    e.message = 'Le message doit contenir au moins 20 caractères'
  }
  return e
}

async function soumettre() {
  erreurs.value = valider()
  if (Object.keys(erreurs.value).length > 0) return

  etat.value = 'submitting'
  messageErreur.value = ''

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.value.sujet,
        body: form.value.message,
        nom: form.value.nom,
        email: form.value.email,
      }),
    })

    if (!response.ok) {
      throw new Error(`Erreur serveur : ${response.status}`)
    }

    reponseAPI.value = await response.json()
    etat.value = 'success'
  } catch (err) {
    messageErreur.value = err.message || 'Une erreur inattendue est survenue.'
    etat.value = 'error'
  }
}

function reinitialiser() {
  form.value = { nom: '', email: '', sujet: '', message: '' }
  erreurs.value = {}
  reponseAPI.value = null
  etat.value = 'idle'
}

const messageCount = computed(() => form.value.message.length)
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <div class="ex16-wrapper">

      <!-- État : Success -->
      <div v-if="etat === 'success'" class="state-card state-success">
        <div class="state-icon">✓</div>
        <h2>Message envoyé avec succès !</h2>
        <p>Votre message a bien été transmis. Voici le récapitulatif :</p>
        <dl class="recap">
          <dt>Nom</dt>
          <dd>{{ reponseAPI?.nom }}</dd>
          <dt>Email</dt>
          <dd>{{ reponseAPI?.email }}</dd>
          <dt>Sujet</dt>
          <dd>{{ reponseAPI?.title }}</dd>
          <dt>Message</dt>
          <dd>{{ reponseAPI?.body }}</dd>
          <dt>ID de confirmation</dt>
          <dd>#{{ reponseAPI?.id }}</dd>
        </dl>
        <button class="btn btn-primary" @click="reinitialiser">Envoyer un nouveau message</button>
      </div>

      <!-- État : Error -->
      <div v-else-if="etat === 'error'" class="state-card state-error">
        <div class="state-icon">✕</div>
        <h2>Une erreur est survenue</h2>
        <p>{{ messageErreur }}</p>
        <button class="btn btn-danger" @click="etat = 'idle'">Réessayer</button>
      </div>

      <!-- États : Idle & Submitting -->
      <form v-else class="contact-form" @submit.prevent="soumettre" novalidate>
        <h2 class="form-title">Formulaire de contact</h2>

        <div class="form-group">
          <label for="nom">Nom complet <span class="required">*</span></label>
          <input
            id="nom"
            v-model="form.nom"
            type="text"
            placeholder="Jean Dupont"
            :disabled="etat === 'submitting'"
            :class="{ 'input-error': erreurs.nom }"
          />
          <span v-if="erreurs.nom" class="erreur-msg">{{ erreurs.nom }}</span>
        </div>

        <div class="form-group">
          <label for="email">Adresse email <span class="required">*</span></label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="jean@example.com"
            :disabled="etat === 'submitting'"
            :class="{ 'input-error': erreurs.email }"
          />
          <span v-if="erreurs.email" class="erreur-msg">{{ erreurs.email }}</span>
        </div>

        <div class="form-group">
          <label for="sujet">Sujet <span class="required">*</span></label>
          <select
            id="sujet"
            v-model="form.sujet"
            :disabled="etat === 'submitting'"
            :class="{ 'input-error': erreurs.sujet }"
          >
            <option value="">-- Choisissez un sujet --</option>
            <option v-for="s in sujets" :key="s" :value="s">{{ s }}</option>
          </select>
          <span v-if="erreurs.sujet" class="erreur-msg">{{ erreurs.sujet }}</span>
        </div>

        <div class="form-group">
          <label for="message">
            Message <span class="required">*</span>
            <span class="char-count" :class="{ ok: messageCount >= 20 }">{{ messageCount }}/20 min.</span>
          </label>
          <textarea
            id="message"
            v-model="form.message"
            rows="5"
            placeholder="Décrivez votre demande en détail..."
            :disabled="etat === 'submitting'"
            :class="{ 'input-error': erreurs.message }"
          ></textarea>
          <span v-if="erreurs.message" class="erreur-msg">{{ erreurs.message }}</span>
        </div>

        <button type="submit" class="btn btn-primary btn-submit" :disabled="etat === 'submitting'">
          <span v-if="etat === 'submitting'" class="spinner-row">
            <span class="spinner"></span>
            Envoi en cours...
          </span>
          <span v-else>Envoyer le message</span>
        </button>
      </form>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex16-wrapper {
  max-width: 560px;
  margin: 0 auto;
  padding: 1rem;
}

/* Form */
.contact-form {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.form-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1.1rem;
}

label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.required {
  color: #ef4444;
}

input,
select,
textarea {
  padding: 0.55rem 0.75rem;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
  font-family: inherit;
  color: #1e293b;
  background: #fff;
  transition: border-color 0.2s;
  resize: vertical;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}

input:disabled,
select:disabled,
textarea:disabled {
  background: #f8fafc;
  color: #94a3b8;
  cursor: not-allowed;
}

.input-error {
  border-color: #ef4444 !important;
}

.erreur-msg {
  font-size: 0.8rem;
  color: #ef4444;
}

.char-count {
  font-size: 0.75rem;
  font-weight: 400;
  color: #94a3b8;
  transition: color 0.2s;
}

.char-count.ok {
  color: #22c55e;
}

/* Submit button */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.65rem 1.4rem;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn:not(:disabled):active {
  transform: scale(0.98);
}

.btn-primary {
  background: #6366f1;
  color: #fff;
}

.btn-primary:not(:disabled):hover {
  background: #4f46e5;
}

.btn-danger {
  background: #ef4444;
  color: #fff;
}

.btn-submit {
  width: 100%;
  margin-top: 0.5rem;
}

/* Spinner */
.spinner-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* State cards */
.state-card {
  border-radius: 12px;
  padding: 2.5rem 2rem;
  text-align: center;
  border: 1.5px solid;
}

.state-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 auto 1rem;
}

.state-success {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.state-success .state-icon {
  background: #22c55e;
  color: #fff;
}

.state-success h2 {
  color: #166534;
  margin: 0 0 0.5rem;
}

.state-error {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.state-error .state-icon {
  background: #ef4444;
  color: #fff;
}

.state-error h2 {
  color: #991b1b;
  margin: 0 0 0.5rem;
}

/* Recap */
.recap {
  text-align: left;
  background: #fff;
  border: 1px solid #bbf7d0;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin: 1.25rem 0;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.4rem 1rem;
}

.recap dt {
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #4ade80;
  align-self: start;
  padding-top: 2px;
}

.recap dd {
  margin: 0;
  font-size: 0.9rem;
  color: #14532d;
  word-break: break-word;
}
</style>
