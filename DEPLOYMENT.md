# 🚀 ViShop - Guide de Déploiement (Hackathon)

Suivez ces étapes dans l'ordre pour mettre votre projet en ligne et impressionner les juges.

## 🏁 Prérequis

1. Un compte **Google Cloud Console** avec un projet actif.
2. Un compte **Vercel**.
3. Le **gcloud SDK** installé localement (`gcloud auth login`).

---

## 🛠 Étape 1 : Déployer l'Agent (IA)

L'agent est le cœur intelligent qui analyse les images avec Gemini.

1. Allez dans le dossier `vishop-agent`.
2. (Optionnel mais recommandé) Préparer l'infrastructure :

   ```bash
   make setup-dev-env
   ```

3. Déployer sur Cloud Run :

   ```bash
   make deploy
   ```

4. **Notez l'URL générée** (ex: `https://vishop-agent-xxx.a.run.app`).

---

## 🏗 Étape 2 : Déployer le Backend (Orchestrateur)

Le backend gère la logique métier et la communication.

1. Allez dans le dossier `vishop-backend`.
2. Déployer sur Cloud Run :

   ```bash
   gcloud run deploy vishop-backend \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars="GOOGLE_API_KEY=VOTRE_CLE_ICI"
   ```

3. **Notez l'URL générée** (ex: `https://vishop-backend-xxx.a.run.app`).

---

## 🌐 Étape 3 : Déployer le Site Web (Landing Page)

C'est ici que les juges vont atterrir.

1. Connectez votre dépôt GitHub à **Vercel**.
2. Configurez les **Variables d'Environnement** sur Vercel :
   - `VITE_AGENT_URL` : L'URL de l'Agent (Étape 1).
   - `VITE_BACKEND_URL` : L'URL du Backend (Étape 2).
3. Déployez.
4. **Notez l'URL de votre site** (ex: `https://vishop.vercel.app`).

---

## 🧩 Étape 4 : Configurer l'Extension

Comme l'extension n'est pas sur le Store, elle doit être testée localement.

1. Dans `vishop-extension/config.ts` (ou via `.env` Plasmo), assurez-vous que les URLs pointent vers vos services déployés.
2. Build l'extension :

   ```bash
   npm run build
   ```

3. Dans Chrome, allez sur `chrome://extensions`, activez le **Mode Développeur**, et cliquez sur **Charger l'extension non empaquetée**. Sélectionnez le dossier `build/chrome-mv3-prod`.

---

## 💡 Conseils pour la Vidéo de Démo

- Montrez le **Style Chat** sur le site web (pas besoin d'install).
- Montrez l'**Extension** sur une vidéo YouTube pour prouver qu'elle fonctionne sur de vrais sites e-commerce.

---

## 🔗 Architecture Finale

- **Frontend** : Vercel (React)
- **IA/Agent** : Google Cloud Run (Python ADK)
- **Backend** : Google Cloud Run (FastAPI)
- **Extension** : Local Mode (Plasmo)

---

## 🤖 Automatisation (GitHub Actions)

Le workflow est prêt dans `.github/workflows/deploy-services.yml`. Pour l'activer, ajoutez ces **Secrets** dans votre dépôt GitHub (`Settings > Secrets and variables > Actions`) :

1. `GCP_SA_KEY` : Le JSON de votre Service Account Google Cloud.
2. `GOOGLE_API_KEY` : Votre clé API Gemini.
