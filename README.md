# Dhruv Bhatiya — Creator Studio & Personal Website

A modern, high-performance personal portfolio and content hub with direct **YouTube Data API v3** integration, responsive photo gallery, and an authenticated **Admin Studio Dashboard**. Built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS**.

---

## 🌟 Key Features

1. **YouTube Integration & Direct Uploader**:
   - Live integration with the **YouTube Data API v3**.
   - Server-side OAuth 2.0 authorization (`/api/youtube/auth` and `/api/youtube/callback`).
   - Direct video uploader with title, description, privacy controls (public, unlisted, private), and upload progress.
   - Embedded responsive 16:9 YouTube video player modal (`VideoModal`).
   - Smart fallback seed catalog for offline or pre-configured local development.

2. **Photo Gallery & Lightbox**:
   - Responsive multi-category photography portfolio (Landscape, Street, Architecture, Portraits, Studio).
   - Fullscreen interactive lightbox modal with keyboard navigation (`←`/`→`/`Esc`), full-size preview, and download.
   - Server-side image storage (`public/uploads`) with persistent JSON database (`data/database.json`).

3. **Creator Admin Studio (`/admin`)**:
   - Protected with passphrase authentication (`ADMIN_PASSWORD`).
   - Video upload form with simulated progress and YouTube publishing.
   - Photo upload form with real-time preview and metadata tags.
   - Management tables with live preview, metadata editing, and deletion.
   - Step-by-step Google Cloud Platform OAuth configuration assistant.

4. **Global Theme System & Tailored Design**:
   - Complete CSS variable configuration in `src/app/globals.css`.
   - Dual theme support (Light & Dark mode) with automatic system preference detection and manual toggle.
   - Glassmorphic navigation and card design with custom scrollbars and hover micro-animations.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** v18.17+ or v20+ / v24+
- **npm** or **pnpm** / **yarn**

### 2. Installation

Clone or open the repository folder, then install dependencies:
```bash
npm install
```

### 3. Environment Configuration

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Default local credentials:
```env
ADMIN_PASSWORD=admin
GOOGLE_REDIRECT_URI=http://localhost:3000/api/youtube/callback
```

### 4. Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🔑 YouTube Data API v3 & Google Cloud Setup

To enable live uploads and channel syncing with your real YouTube channel:

1. **Create a Google Cloud Project**:
   - Visit the [Google Cloud Console](https://console.cloud.google.com).
   - Create a new project (e.g., `Dhruv-Bhatiya-Studio`).

2. **Enable YouTube Data API v3**:
   - Navigate to **APIs & Services &rarr; Library**.
   - Search for **YouTube Data API v3** and click **Enable**.

3. **Create OAuth 2.0 Credentials**:
   - Go to **APIs & Services &rarr; Credentials**.
   - Click **Create Credentials &rarr; OAuth Client ID**.
   - Select **Web Application**.
   - Under **Authorized redirect URIs**, add:
     ```
     http://localhost:3000/api/youtube/callback
     ```
   - Copy the generated **Client ID** and **Client Secret**.

4. **Update `.env.local`**:
   ```env
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/youtube/callback
   YOUTUBE_API_KEY=your_public_api_key
   YOUTUBE_CHANNEL_ID=your_youtube_channel_id
   ```

5. **Authorize in the Admin Studio**:
   - Visit [http://localhost:3000/admin](http://localhost:3000/admin).
   - Log in with password `admin`.
   - Click **YouTube API & OAuth Config** tab &rarr; **Authorize YouTube Channel**.

---

## 🎨 Global Theme Customization

The color scheme is defined using CSS variables in `src/app/globals.css`:

```css
:root {
  --primary: #2563eb;       /* Brand Primary */
  --secondary: #7c3aed;     /* Creative Accent */
  --accent: #f43f5e;        /* YouTube Accent */
  --background: #f8fafc;    /* Page Background */
  --surface: #ffffff;       /* Cards & Modals */
  --text-primary: #0f172a;  /* Main text */
  --text-secondary: #475569;/* Subtle text */
  --border: #e2e8f0;        /* Borders */
}

.dark {
  --primary: #3b82f6;
  --background: #090d16;
  --surface: #111827;
  --text-primary: #f8fafc;
  --border: #1e293b;
}
```

Updating these variables automatically applies theme colors across all components.

---

## 📁 Suggested Project Structure

```
├── data/
│   └── database.json          # Persistent file-based store for photos & videos
├── public/
│   └── uploads/               # Stored image files uploaded via Admin
├── src/
│   ├── app/
│   │   ├── admin/page.tsx     # Admin Studio Dashboard
│   │   ├── api/
│   │   │   ├── admin/auth/    # Session & password verification
│   │   │   ├── photos/        # Image upload & metadata endpoints
│   │   │   └── youtube/       # OAuth, videos listing & upload routes
│   │   ├── gallery/page.tsx   # Photo Gallery with Lightbox
│   │   ├── videos/page.tsx    # YouTube Video Catalog
│   │   ├── globals.css        # Global theme variables & Tailwind setup
│   │   ├── layout.tsx         # Root layout with Toast & Navbar
│   │   └── page.tsx           # Home landing page
│   ├── components/
│   │   ├── Navbar.tsx         # Responsive navbar with theme toggle
│   │   ├── Footer.tsx         # Footer with social & status badges
│   │   ├── HeroSection.tsx    # Hero with profile image & stats
│   │   ├── FeaturedVideos.tsx # Video grid with player triggers
│   │   ├── RecentPhotos.tsx   # Photo highlights
│   │   ├── ContactSection.tsx # Contact form
│   │   ├── VideoModal.tsx     # Embedded YouTube player modal
│   │   ├── PhotoLightbox.tsx  # Fullscreen image viewer
│   │   ├── ThemeToggle.tsx    # Light/Dark mode switcher
│   │   └── Toast.tsx          # Feedback toast alerts
│   ├── lib/
│   │   ├── auth.ts            # Admin session & authentication logic
│   │   ├── db.ts              # Database operations & seed loader
│   │   └── youtube.ts         # YouTube API v3 & OAuth 2.0 client
│   └── types/
│       └── index.ts           # Shared TypeScript interfaces
├── .env.example               # Template environment variables
└── README.md                  # Project documentation
```

---

## 🛠️ Production Build

To run type checking, linting, and build the production bundle:

```bash
npm run build
npm run start
```
