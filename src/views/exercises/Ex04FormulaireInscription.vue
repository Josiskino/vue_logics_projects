<script setup>
import { reactive, ref } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 4,
  titre: 'Formulaire d\'Inscription avec Validation',
  niveau: 1,
  concepts: ['v-model', 'reactive', 'validation', '@submit'],
}

const enonce = `
<p>Tu vas créer un <strong>formulaire d'inscription</strong> complet avec validation côté client.</p>
<ul>
  <li>Champs requis : <strong>prénom</strong>, <strong>nom</strong>, <strong>email</strong>, <strong>mot de passe</strong>, <strong>confirmation</strong> et <strong>âge</strong></li>
  <li>Validation à la soumission : tous les champs sont obligatoires</li>
  <li>L'email doit contenir un <code>@</code></li>
  <li>Le mot de passe doit faire au moins <strong>8 caractères</strong></li>
  <li>La confirmation doit correspondre au mot de passe</li>
  <li>L'âge doit être compris entre <strong>18 et 99 ans</strong></li>
  <li>Afficher les <strong>messages d'erreur</strong> sous chaque champ invalide</li>
  <li>En cas de succès, afficher un <strong>message de bienvenue</strong> avec le prénom</li>
</ul>
`

const savoir = [
  {
    titre: 'reactive() — grouper les données de formulaire',
    texte: `<code>reactive()</code> rend un objet entier réactif d'un coup. Idéal pour les formulaires. Contrairement à <code>ref()</code>, on accède directement aux propriétés sans <code>.value</code>.`,
    code: `const form = reactive({
  prenom: '',
  nom: '',
  email: '',
  motDePasse: '',
})

// Accès direct (pas de .value) :
form.prenom = 'Alice'
console.log(form.email)

// Dans le template :
// <input v-model="form.prenom" />`,
    lien: 'https://fr.vuejs.org/guide/essentials/reactivity-fundamentals.html#reactive',
  },
  {
    titre: 'Écrire une fonction de validation',
    texte: `Une bonne validation remplit un objet <code>erreurs</code> avec des messages texte, puis retourne <code>false</code> si des erreurs existent. Chaque champ vérifié reçoit une clé dans l'objet.`,
    code: `const erreurs = reactive({})

function valider() {
  // Vide les erreurs précédentes
  Object.keys(erreurs).forEach(k => delete erreurs[k])

  if (!form.prenom.trim())
    erreurs.prenom = 'Le prénom est obligatoire.'

  if (!form.email.includes('@'))
    erreurs.email = 'Email invalide.'

  if (form.motDePasse.length < 8)
    erreurs.motDePasse = 'Minimum 8 caractères.'

  return Object.keys(erreurs).length === 0
}`,
  },
  {
    titre: '@submit.prevent — intercepter le formulaire',
    texte: `Par défaut, un <code>&lt;form&gt;</code> recharge la page à la soumission. <code>@submit.prevent</code> bloque ce comportement et appelle ta fonction à la place.`,
    code: `function soumettre() {
  if (!valider()) return  // stop si erreurs

  // Formulaire valide : traitement
  console.log('Inscrit !', form.prenom)
}

// Template :
// <form @submit.prevent="soumettre">
//   ...
// </form>`,
    lien: 'https://fr.vuejs.org/guide/essentials/event-handling.html#event-modifiers',
  },
]

const indices = [
  `Utilise <code>reactive()</code> pour le formulaire : <code>const form = reactive({ prenom: '', nom: '', email: '', motDePasse: '', confirmation: '', age: '' })</code>`,
  `Crée <code>const erreurs = reactive({})</code> et remplis-le dans <code>valider()</code>. Au début de <code>valider()</code>, vide les erreurs avec <code>Object.keys(erreurs).forEach(k => delete erreurs[k])</code>`,
  `Pour afficher les erreurs : <code>&lt;span v-if="erreurs.email" class="erreur"&gt;{{ erreurs.email }}&lt;/span&gt;</code>`,
]

// ── Code de l'étudiant ────────────────────────────────────────────────────

// TODO 1 : Déclare le formulaire avec reactive()
const form = reactive({
  prenom: '',
  nom: '',
  email: '',
  motDePasse: '',
  confirmation: '',
  age: '',
})

// TODO 2 : Déclare l'objet erreurs et la ref succès
const erreurs = reactive({})
const succes = ref(false)

// TODO 3 : Écris la fonction valider() qui remplit "erreurs" et retourne true/false
function valider() {
  // Vider les erreurs précédentes
  Object.keys(erreurs).forEach(k => delete erreurs[k])

  if (!form.prenom.trim())
    erreurs.prenom = 'Le prénom est obligatoire.'

  if (!form.nom.trim())
    erreurs.nom = 'Le nom est obligatoire.'

  if (!form.email.trim())
    erreurs.email = 'L\'email est obligatoire.'
  else if (!form.email.includes('@'))
    erreurs.email = 'L\'email doit contenir un @.'

  if (!form.motDePasse)
    erreurs.motDePasse = 'Le mot de passe est obligatoire.'
  else if (form.motDePasse.length < 8)
    erreurs.motDePasse = 'Le mot de passe doit faire au moins 8 caractères.'

  if (!form.confirmation)
    erreurs.confirmation = 'Veuillez confirmer le mot de passe.'
  else if (form.confirmation !== form.motDePasse)
    erreurs.confirmation = 'Les mots de passe ne correspondent pas.'

  const age = Number(form.age)
  if (!form.age)
    erreurs.age = 'L\'âge est obligatoire.'
  else if (isNaN(age) || age < 18 || age > 99)
    erreurs.age = 'L\'âge doit être compris entre 18 et 99 ans.'

  return Object.keys(erreurs).length === 0
}

// TODO 4 : Écris la fonction soumettre()
function soumettre() {
  if (!valider()) return
  succes.value = true
}

function recommencer() {
  succes.value = false
  Object.keys(erreurs).forEach(k => delete erreurs[k])
  Object.keys(form).forEach(k => (form[k] = ''))
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- Message de succès -->
      <div v-if="succes" class="succes-bloc">
        <div class="succes-icone">✓</div>
        <h3 class="succes-titre">Bienvenue, {{ form.prenom }} !</h3>
        <p class="succes-texte">Ton inscription a bien été enregistrée.</p>
        <button class="btn-secondaire" @click="recommencer">Recommencer</button>
      </div>

      <!-- Formulaire — ajoute @submit.prevent="soumettre" -->
      <form v-else class="formulaire" @submit.prevent="soumettre" novalidate>

        <!-- Ligne prénom / nom -->
        <div class="ligne-double">
          <div class="champ-groupe">
            <label class="label" for="prenom">Prénom <span class="requis">*</span></label>
            <input
              id="prenom"
              v-model="form.prenom"
              class="champ"
              :class="{ invalide: erreurs.prenom }"
              type="text"
              placeholder="Alice"
              autocomplete="given-name"
            />
            <span v-if="erreurs.prenom" class="erreur">{{ erreurs.prenom }}</span>
          </div>

          <div class="champ-groupe">
            <label class="label" for="nom">Nom <span class="requis">*</span></label>
            <input
              id="nom"
              v-model="form.nom"
              class="champ"
              :class="{ invalide: erreurs.nom }"
              type="text"
              placeholder="Dupont"
              autocomplete="family-name"
            />
            <span v-if="erreurs.nom" class="erreur">{{ erreurs.nom }}</span>
          </div>
        </div>

        <!-- Email -->
        <div class="champ-groupe">
          <label class="label" for="email">Adresse email <span class="requis">*</span></label>
          <input
            id="email"
            v-model="form.email"
            class="champ"
            :class="{ invalide: erreurs.email }"
            type="email"
            placeholder="alice@exemple.fr"
            autocomplete="email"
          />
          <span v-if="erreurs.email" class="erreur">{{ erreurs.email }}</span>
        </div>

        <!-- Mot de passe -->
        <div class="champ-groupe">
          <label class="label" for="motDePasse">Mot de passe <span class="requis">*</span></label>
          <input
            id="motDePasse"
            v-model="form.motDePasse"
            class="champ"
            :class="{ invalide: erreurs.motDePasse }"
            type="password"
            placeholder="8 caractères minimum"
            autocomplete="new-password"
          />
          <span v-if="erreurs.motDePasse" class="erreur">{{ erreurs.motDePasse }}</span>
        </div>

        <!-- Confirmation -->
        <div class="champ-groupe">
          <label class="label" for="confirmation">Confirmer le mot de passe <span class="requis">*</span></label>
          <input
            id="confirmation"
            v-model="form.confirmation"
            class="champ"
            :class="{ invalide: erreurs.confirmation }"
            type="password"
            placeholder="Répète ton mot de passe"
            autocomplete="new-password"
          />
          <span v-if="erreurs.confirmation" class="erreur">{{ erreurs.confirmation }}</span>
        </div>

        <!-- Âge -->
        <div class="champ-groupe champ-age">
          <label class="label" for="age">Âge <span class="requis">*</span></label>
          <input
            id="age"
            v-model="form.age"
            class="champ"
            :class="{ invalide: erreurs.age }"
            type="number"
            placeholder="18"
            min="18"
            max="99"
          />
          <span v-if="erreurs.age" class="erreur">{{ erreurs.age }}</span>
        </div>

        <p class="mention-requis"><span class="requis">*</span> Champs obligatoires</p>

        <!-- Bouton de soumission -->
        <button type="submit" class="btn-soumettre">S'inscrire</button>

      </form>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  padding: 1.5rem;
  max-width: 520px;
  margin: 0 auto;
}

/* ── Formulaire ── */
.formulaire {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ligne-double {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

@media (max-width: 480px) {
  .ligne-double {
    grid-template-columns: 1fr;
  }
}

.champ-groupe {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.champ-age {
  max-width: 160px;
}

.label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #374151;
}

.requis {
  color: #ef4444;
}

.champ {
  padding: 0.6rem 0.85rem;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #111827;
  background: #fff;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.champ:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}

.champ.invalide {
  border-color: #ef4444;
  background-color: #fff8f8;
}

.champ.invalide:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}

.erreur {
  font-size: 0.8rem;
  color: #dc2626;
  font-weight: 500;
}

.mention-requis {
  font-size: 0.78rem;
  color: #9ca3af;
  margin: 0;
}

.btn-soumettre {
  padding: 0.75rem;
  background-color: #6366f1;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
  margin-top: 0.25rem;
}

.btn-soumettre:hover {
  background-color: #4f46e5;
}

.btn-soumettre:active {
  transform: scale(0.98);
}

/* ── Succès ── */
.succes-bloc {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 2.5rem 1.5rem;
  text-align: center;
}

.succes-icone {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: #22c55e;
  color: #fff;
  font-size: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.succes-titre {
  font-size: 1.3rem;
  font-weight: 700;
  color: #15803d;
  margin: 0;
}

.succes-texte {
  color: #4b5563;
  margin: 0;
}

.btn-secondaire {
  margin-top: 0.5rem;
  padding: 0.5rem 1.25rem;
  background: #f1f5f9;
  color: #475569;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-secondaire:hover {
  background: #e2e8f0;
}
</style>
