# Markipedia

Markipedia is a modern reimagining of Wikipedia designed for the content-rich web. Inspired by the minimalist, focused reading layout of Medium, it makes reading articles a pleasure and writing them as simple as typing standard Markdown.

---

## Features

### 📖 Reader-First Experience
Enjoy a clean, distraction-free environment. Markipedia presents articles in a single, focused column with carefully selected typography, optimal line lengths, and a built-in dark mode to minimize eye strain.

### ✍️ Split-Screen Markdown Editor
Write markdown on the left and see beautiful, real-time live formatting on the right. The interactive editor captures the `Tab` key to enable code-editor-style indentation.

### 🔑 Flexible & Secure Authentication
Get started quickly. Register a local email/password account or login instantly using secure, one-click social integrations with Google and GitHub.

### 🔍 Advanced Search & Discovery
Explore articles effortlessly. Markipedia index-searches database entries and allows filtering results by tags, author profiles, and publication status.

### 🛠️ Dashboards & Administrative Moderation
Users get a personalized dashboard to manage drafts and publish articles. Platform administrators have a dedicated console to view site-wide metrics, moderate user accounts, and manage content.

---

## Architecture

Markipedia is built on a modern, decoupled, type-safe fullstack architecture:

```text
├── client/           # React 19 single-page application frontend
├── server/           # Express.js REST API backend
├── setup.sh          # Unified project setup script
└── boot.sh           # Generated multi-process startup script
```

### Frontend Client
The frontend is a React application built with TypeScript and compiled using Vite.
* **Styling & UI**: Crafted using Tailwind CSS for responsive layouts and headless primitives from Radix UI for accessible user interactions.
* **State Management**: Uses TanStack Query (React Query) for efficient caching, background updates, and seamless server-state synchronization.

### Backend Server
The backend is a Node.js and Express REST API written in TypeScript.
* **Pattern**: Follows a clean Controller-Service-Repository pattern, separating the web/routing layer from business logic and database persistence.
* **Database**: Uses MongoDB and Mongoose schemas. Slug generation is automatically processed in pre-save hooks to keep URLs clean and user-friendly.

### Security & Authentication
* **Authentication**: Managed via Passport.js implementing local authentication and social OAuth (Google and GitHub). Sessions are secured using HTTP-only JSON Web Tokens (JWT) stored in secure cookies.
* **Security Middleware**: Integrates Helmet for HTTP header protection, strict CORS policies, and rate-limiting to prevent brute-force API attacks.

---

## Getting Started

### Prerequisites
Before setting up the project, make sure you have the following installed:
* **Node.js** (v18 or higher) and **npm**
* **MongoDB** (running locally or in the cloud)
* **tmux** (optional, recommended for using the automated split-pane startup script)

### Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/RutKoticha/markipedia.git
   cd markipedia
   ```

2. **Run the Setup Script**
   Execute the interactive setup script from the project root:
   ```bash
   ./setup.sh
   ```
   This script will:
   * Validate that system prerequisites are installed.
   * Install npm dependencies for both the `client` and `server`.
   * Guide you through configuring the `.env` settings (Port, MongoDB URI, JWT secrets, and OAuth credentials).
   * Generate the `boot.sh` runner script.

### Running the Application

Once setup is complete, you can start both the client and server concurrently using the generated boot script:

```bash
./boot.sh
```

*Note: This script uses tmux to open a split-pane layout showing both server and client logs in a single terminal. To detach from the session and keep the processes running in the background, press `Ctrl+B` then `D`.*
