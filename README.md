# 🎓 EduLearn

### Learn Skills. Build Your Future.

**EduLearn** is a full-stack e-learning platform where students can browse a live course catalog, enroll, watch video lessons, track their progress, take quizzes, and earn verifiable certificates — and where instructors can create and manage their own courses.

This repository contains the **frontend**: a React + TypeScript single-page app that talks to the EduLearn REST API.

🌐 **Live Demo:** https://edu-learn-virid.vercel.app
🔌 **Live API:** https://edulearn-server-lr7v.onrender.com/api
🖥️ **Backend Repository:** https://github.com/Cyber-Artisans/EduLearn-Server

> The live deployment was verified end-to-end on 2026-12-21: the homepage, 12 published courses, 8 categories, category filtering, and course detail pages with curriculum all load from the production API.

---

## ✨ Features

### For Students

* 📚 **Live Course Catalog**
  Courses and categories are loaded live from the backend API.

* 🔎 **Search, Filtering & Sorting**
  Search by keyword and filter by category, level, minimum rating, and free/paid, with sorting by popularity, rating, newest, or price. Filters live in the URL, so filtered views are shareable.

* 🔐 **Authentication**
  Register as a student or instructor and log in. Protected routes keep dashboards and learning pages behind login, and instructor-only routes are role-guarded.

* 🎒 **Enrollment & My Courses**
  Enroll in courses, see them in your dashboard and My Courses, and pick up right where you left off.

* ▶️ **Video Lessons & Progress Tracking**
  Watch lessons in the built-in player, mark lessons complete, and see server-calculated progress percentages across the dashboard.

* 📝 **Module Quizzes**
  Take module quizzes that are graded on the server (answers never ship to the browser), then review your results and past attempts.

* 🏆 **Server-Issued Certificates**
  Completing a course earns a certificate issued by the backend. Anyone can verify one publicly at `/verify/<code>` — no account needed.

* ❤️ **Wishlist**
  Save courses to revisit later. Logged-in wishlists are stored on the server; courses saved as a guest merge into your account when you log in.

* 👩‍🏫 **Instructor Directory**
  Browse instructors at `/instructors` and open a profile at `/instructors/<id>` to see their published courses, student totals, and ratings — all aggregated live by the backend (instructors appear once they publish a course).

* ⭐ **Course Reviews**
  Enrolled students rate and review courses; reviews, homepage testimonials, and platform statistics all come from the backend API — no placeholder numbers.

* 🤖 **EduLearn Assistant**
  A floating chat assistant on every page that recommends real courses from the live catalog (exact prices, ratings, and course links) and answers questions about enrollment, quizzes, and certificates. It is powered by Gemini through the backend (`POST /api/assistant/chat`, key stays server-side) with an honest catalog fallback when Gemini is not configured.

* 👤 **Profile & Dashboard**
  Manage your profile and password, and see learning stats at a glance.

### For Instructors

* 📊 **Instructor Dashboard**
  Course, student, and enrollment stats, rating breakdowns, top courses, and recent enrollments.

* 🛠️ **Course Builder**
  Create and edit courses, then build out modules and lessons in a dedicated builder view. New courses start as private **drafts** — publish them (once they have at least one lesson) to list them in the public catalog, and unpublish any time to hide them again; students who already enrolled keep their access.

* 🎬 **Lesson Videos: Upload or Link**
  Upload lesson videos (MP4/WebM, up to 100 MB) straight to Cloudinary using server-signed uploads — files never pass through the API server — or paste a YouTube, Vimeo, or direct MP4/WebM link in the builder (with lesson description and free-preview toggle). YouTube/Vimeo links play through their embed players; lessons without a video say so honestly.

* ❓ **Quiz Editor**
  Create, edit, and delete the quiz attached to each module.

### Platform

* 📱 **Fully Responsive Design**
  A consistent experience across desktop, tablet, and mobile, including a mobile navigation drawer and mobile filter drawer.

* 🌙 **Light & Dark Themes**
  Custom DaisyUI themes (`edulearn-light` / `edulearn-dark`) with a theme toggle.

* 🧩 **Reusable Components**
  Organized component library (course, dashboard, instructor, lesson, quiz, certificate, and more) with React Context providers for auth, catalog, enrollment, quizzes, certificates, and wishlist state.

---

# 🏗️ Architecture

```text
┌─────────────────────────────┐        ┌──────────────────────────────┐        ┌──────────────────┐
│  Frontend (this repo)       │  HTTPS │  Backend API                 │        │  Database        │
│  React 19 + TypeScript      │ ─────► │  Express + TypeScript        │ ─────► │  MongoDB Atlas   │
│  Vite · Tailwind · DaisyUI  │  JSON  │  Render (free tier)          │        │                  │
│  Hosted on Vercel           │        │  Blueprint via render.yaml   │        │                  │
└─────────────────────────────┘        └──────────────────────────────┘        └──────────────────┘
                                                      │
                                                      ▼
                                               ┌──────────────┐
                                               │  Cloudinary  │
                                               │  lesson video│
                                               └──────────────┘
```

| Piece | Technology | Hosting |
| ----- | ---------- | ------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, DaisyUI 5, React Router 7 | [Vercel](https://edu-learn-virid.vercel.app) |
| Backend API | Express, TypeScript ([EduLearn-Server](https://github.com/Cyber-Artisans/EduLearn-Server)) | [Render](https://edulearn-server-lr7v.onrender.com/api) (free tier, Singapore) |
| Database | MongoDB | MongoDB Atlas |
| Video | Cloudinary (signed direct uploads) | Cloudinary |

The API health check lives at https://edulearn-server-lr7v.onrender.com/api/health.

> ⏳ **Free-tier note:** the Render backend sleeps after a period of inactivity, so the first request after a quiet spell can take ~30–60 seconds while it wakes up. Subsequent requests are fast.

---

# 🛠️ Tech Stack

<p>
  <img src="https://skillicons.dev/icons?i=react,typescript,tailwind,vite" />
</p>

* ⚛️ **React 19**
* 🔷 **TypeScript**
* ⚡ **Vite**
* 🎨 **Tailwind CSS 4**
* 🌸 **DaisyUI 5**
* 🧭 **React Router 7**
* 🔣 **React Icons**
* ✒️ **Inter Font**

---

# 🚀 Getting Started

## 1. Clone the Repository

```bash
git clone https://github.com/Cyber-Artisans/EduLearn.git
cd EduLearn
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Configure the API URL (optional)

By default the app talks to a locally running backend at `http://localhost:5000/api`. To point it somewhere else, copy the example env file and edit it:

```bash
cp .env.example .env
```

```bash
# .env — include /api, no trailing slash
VITE_API_URL=http://localhost:5000/api
```

You can also point `VITE_API_URL` at the live API (`https://edulearn-server-lr7v.onrender.com/api`) if you don't want to run the backend locally. To run the full stack, see the [backend repository](https://github.com/Cyber-Artisans/EduLearn-Server).

## 4. Start the Development Server

```bash
npm run dev
```

Vite will start the development server and provide a local URL where you can access the application.

---

# 🔑 Environment Variables

| Variable | Required | Local default | Production value |
| -------- | -------- | ------------- | ---------------- |
| `VITE_API_URL` | No | `http://localhost:5000/api` | `https://edulearn-server-lr7v.onrender.com/api` |

`VITE_API_URL` is the base URL of the EduLearn backend API, including the `/api` suffix and with no trailing slash. It is the frontend's only environment variable — there are no secrets in this repo; authentication tokens are issued by the backend at login.

Because Vite inlines `VITE_*` variables at **build time**, changing the value requires a rebuild/redeploy before it takes effect (see Deployment below).

---

# 📦 Available Scripts

| Command           | Description                                       |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Start the development server                      |
| `npm run build`   | Type-check (`tsc -b`) and build for production    |
| `npm run preview` | Preview the production build                      |
| `npm run lint`    | Run ESLint                                        |

---

# 🚢 Deployment

## Frontend (Vercel)

The frontend is deployed on Vercel at https://edu-learn-virid.vercel.app. The included `vercel.json` rewrites all routes to `index.html` so client-side routing works on refresh and deep links.

To deploy your own copy:

1. Import this repository into Vercel (framework preset: **Vite**).
2. In **Project Settings → Environment Variables**, set `VITE_API_URL` for the **Production** environment to your backend's API URL, e.g. `https://edulearn-server-lr7v.onrender.com/api`.
3. Deploy.

> ⚠️ If you change `VITE_API_URL` after deploying, you must **redeploy** for the new value to be baked into the build. If the site still calls the old API afterwards, redeploy **without the build cache** (Vercel → Deployments → ⋯ → Redeploy → uncheck "Use existing Build Cache").

## Backend (Render + MongoDB Atlas)

The API runs on Render's free tier (Singapore region), provisioned from the `render.yaml` Blueprint in the [backend repository](https://github.com/Cyber-Artisans/EduLearn-Server), with MongoDB Atlas as the database and Cloudinary for lesson video. See that repo's README for backend setup and its environment variables. Remember the free tier sleeps when idle — the first request can take ~30–60 seconds.

---

# 🗂️ Project Structure

```text
src/
├── components/   # Reusable UI, grouped by area (course, dashboard, instructor, quiz, …)
├── context/      # React Context providers: auth, catalog, enrollment, quiz, certificate, wishlist
├── hooks/        # Data and UI hooks (useAuth, useCourseFilters, useTheme, …)
├── layouts/      # Public, auth, and dashboard layouts
├── pages/        # Route pages: public, auth, student, instructor
├── routes/       # Route definitions with protected/guest/instructor guards
├── services/     # API client and per-resource services (auth, courses, enrollment, …)
├── types/        # Shared TypeScript types
└── utils/        # Filtering, progress, and sync helpers
```

---

# 📱 Responsive Design

EduLearn was designed with responsiveness as an important part of the user experience, providing a usable experience across desktop, laptop, tablet, and mobile. Special attention was given to the mobile navigation, course filter drawer, and lesson sidebar so users can comfortably learn on smaller screens.

---

# 🎨 UI & Design

EduLearn uses **Tailwind CSS and DaisyUI** with custom light/dark themes to create a consistent and modern visual system: clean typography (Inter), responsive layouts, reusable UI components, modern cards, interactive elements, and consistent spacing throughout.

---

# 🧠 What I Learned

Building EduLearn strengthened my understanding of modern full-stack development. Through this project, I worked with:

* ⚛️ React component architecture and Context-based state
* 🔷 TypeScript across the frontend and backend
* 🔐 Authentication, protected routes, and role-based access (student/instructor)
* 🔌 REST API integration with a typed service layer
* 📊 Progress tracking, server-graded quizzes, and verifiable certificates
* 🎬 Signed direct-to-Cloudinary video uploads
* 🎨 Tailwind CSS, DaisyUI theming, and responsive design
* ⚡ Vite build tooling and environment-variable handling
* 🚀 Production deployment across Vercel, Render, and MongoDB Atlas

---

# 🔮 Future Improvements

Possible future improvements include:

* 💳 Real payments and checkout for paid courses
* 🔔 Email notifications (enrollment, course updates, certificates)
* 💬 Course discussion forums and Q&A
* ⭐ Review moderation tools
* 📱 Native mobile app
* 🌍 Internationalization

---

# 🌐 Live Demo

<div align="center">

<a href="https://edu-learn-virid.vercel.app/">

<img src="https://img.shields.io/badge/🚀%20Live%20Demo-EduLearn-2563EB?style=for-the-badge&logo=vercel&logoColor=white"/>

</a>

</div>

---

# 👨‍💻 Project

**EduLearn** is a full-stack e-learning platform built to explore modern React development, responsive UI design, component architecture, API integration, and real-world deployment. The backend lives in [Cyber-Artisans/EduLearn-Server](https://github.com/Cyber-Artisans/EduLearn-Server).

### Built With

`React` `TypeScript` `Vite` `Tailwind CSS` `DaisyUI`

---

<div align="center">

### 🎓 Learn Skills. Build Your Future.

**Designed & Built with React and TypeScript 🚀**

</div>
