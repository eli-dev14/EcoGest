# EcoGest - Gestion Intelligente des Déchets Urbains

EcoGest est une solution complète pour la gestion des déchets urbains, connectant les citoyens, les agents de collecte et les administrateurs pour une ville plus propre.

## Fonctionnalités

- **Citoyens** : Signalement d'incidents, carte interactive des points de collecte, suivi des signalements.
- **Agents** : Gestion des tournées, signalement d'incidents, suivi des collectes.
- **Administrateurs** : Tableau de bord global, gestion des utilisateurs, des poubelles et des tournées.

## Technologies

Ce projet est construit avec :

- [Vite](https://vitejs.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [React](https://reactjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (Base de données & Auth)
- [Leaflet](https://leafletjs.com/) (Cartographie)

## Installation et Démarrage

Prérequis : Node.js & npm installés.

1.  **Cloner le dépôt**

    ```bash
    git clone <VOTRE_URL_GIT>
    cd eco-waste-hub
    ```

2.  **Installer les dépendances**

    ```bash
    npm install
    ```


3.  **Lancer le serveur de développement**

    ```bash
    npm run dev
    ```

    L'application sera accessible sur `http://localhost:8080`.

## Déploiement

Vous pouvez déployer ce projet sur n'importe quel hébergeur statique (Vercel, Netlify, etc.).

```bash
npm run build
```
