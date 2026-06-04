# FinGuinée — Assistant Vocal

Assistant vocal intelligent pour la plateforme fintech FinGuinée en Guinée.  
Propulsé par **Claude AI (Anthropic)**, interface style WhatsApp, 100% en français.

---

## Fonctionnement général

```
Utilisateur parle → Microphone → Texte → Backend Node.js → Claude AI → Réponse → Voix
```

Le bot reconnaît la voix de l'utilisateur, envoie le texte au backend, Claude génère une réponse dans le contexte FinGuinée, et le bot lit la réponse à voix haute.

---

## Stack technique

| Couche | Technologie |
|---|---|
| Interface | HTML / CSS / JavaScript vanilla |
| Reconnaissance vocale | Web Speech API (SpeechRecognition) |
| Synthèse vocale | Web Speech API (SpeechSynthesis) |
| Backend local | Node.js + Express |
| Backend production | Vercel Serverless Functions |
| IA | Claude Haiku (Anthropic SDK) |
| Hébergement | Vercel |

---

## Structure du projet

```
finguinee-bot/
├── index.html          # Interface utilisateur
├── style.css           # Design style WhatsApp
├── script.js           # Logique frontend (micro, chat, voix)
├── package.json        # Dépendances pour Vercel
├── .gitignore          # Exclut node_modules et .env
│
├── api/
│   └── chat.js         # Fonction serverless Vercel (production)
│
└── backend/
    ├── server.js       # Serveur Express (développement local)
    ├── package.json    # Dépendances backend local
    ├── .env            # Clé API (jamais committé)
    └── .gitignore      # Protège .env et node_modules
```

---

## Interface

- Design **style WhatsApp** : fond vert foncé en header, bulles de conversation
- Messages utilisateur à **droite** (vert clair)
- Réponses du bot à **gauche** (blanc)
- Indicateur `• • •` pendant que le bot réfléchit
- Historique de conversation conservé dans la session
- Bouton micro fixe en bas de l'écran

---

## Backend

### Développement local (`backend/server.js`)
- Serveur **Express** sur le port 3000
- Middleware **CORS** pour autoriser les requêtes du frontend
- Endpoint **POST /chat** — reçoit `{ message }`, retourne `{ message }`

### Production (`api/chat.js`)
- Même logique, adaptée en **fonction serverless Vercel**
- Pas besoin d'Express — Vercel gère le routing

### Détection automatique de l'URL
```javascript
// script.js choisit automatiquement selon l'environnement
const API_URL = window.location.hostname === "localhost"
    ? "http://localhost:3000/chat"   // local
    : "/api/chat";                   // Vercel
```

---

## Claude AI — Prompt système

Le bot est configuré pour répondre **uniquement** aux sujets FinGuinée :

- Paiements et transactions
- Transferts d'argent
- Dépôts et retraits
- Consultation de solde
- Épargne intelligente
- Sécurité (code PIN, OTP)
- Paiement NFC

Toute question hors sujet reçoit une redirection polie vers les services FinGuinée.

### Vocabulaire officiel intégré

Le prompt inclut le dictionnaire vocal FinGuinée (V001–V038) pour garantir des formulations cohérentes :

| Situation | Formulation |
|---|---|
| Paiement réussi | "Paiement reçu" |
| Fonds insuffisants | "Solde insuffisant" |
| Transfert réussi | "Transfert réussi" |
| Attente NFC | "Approchez votre téléphone" |
| Réseau faible | "Connexion indisponible" |
| Validation | "Confirmez votre paiement" |

### Nettoyage de la réponse

Une fonction `cleanClaudeResponse()` garantit que le frontend reçoit toujours du texte propre, même si Claude renvoie du JSON mal formaté ou entouré de markdown.

---

## Installation locale

```bash
# 1. Cloner le repo
git clone https://github.com/samakouyate/finguinee-bot.git
cd finguinee-bot

# 2. Installer les dépendances backend
cd backend
npm install

# 3. Créer le fichier .env
echo "ANTHROPIC_API_KEY=votre_clé_ici" > .env
echo "PORT=3000" >> .env

# 4. Démarrer le serveur
npm start
```

Ouvrez ensuite `index.html` dans **Chrome** (requis pour la Web Speech API).

---

## Déploiement Vercel

1. Pousser le code sur GitHub
2. Aller sur [vercel.com](https://vercel.com) → importer le repo `finguinee-bot`
3. Ajouter la variable d'environnement :
   - **Nom** : `ANTHROPIC_API_KEY`
   - **Valeur** : votre clé Anthropic
4. Cliquer **Deploy**

Vercel détecte automatiquement le dossier `api/` et déploie `chat.js` comme fonction serverless.

---

## Branches Git

| Branche | Rôle |
|---|---|
| `main` | Code stable, production |
| `dev` | Développement, nouvelles fonctionnalités |

Toutes les modifications se font sur `dev`, puis mergées sur `main` pour la mise en production.

---

## Sécurité

- La clé API Anthropic est stockée uniquement dans `.env` (jamais committé)
- En production, la clé est définie dans les variables d'environnement Vercel
- Le frontend ne contient aucune clé API

---

## Prochaines étapes

- [ ] Support multilingue : Soussou, Pular, Malinké
- [ ] Bouton stop pour couper le micro en cours d'écoute
- [ ] Historique de conversation persistant (base de données)
- [ ] Authentification utilisateur
