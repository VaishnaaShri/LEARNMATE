# LearnMate — Accessible Engineering Learning Companion

LearnMate is a modular, accessibility-first React + TypeScript + Tailwind CSS frontend for first-year engineering students, designed with particular emphasis on blind and low-vision learners.

## Planned Architecture

- **Frontend (this repository)**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Web Speech API preview.
- **Planned Backend**: External **Python FastAPI** REST API (`VITE_API_BASE_URL`).
- **Planned Auth, Database & Storage**: **Supabase** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Firebase is intentionally not used.

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
VITE_API_BASE_URL=""
VITE_USE_DEMO_DATA="true"
VITE_SUPABASE_URL=""
VITE_SUPABASE_ANON_KEY=""
```

When `VITE_API_BASE_URL` is blank, LearnMate runs with clearly labeled demonstration data for **Ohm’s Law**, **Series Circuits**, and **Parallel Circuits**.

## Screens Included

1. **Student Dashboard** — Summary metrics, core 8-step learning flow, topic-wise progress, and recent sessions.
2. **Material Library** — Accessible PDF and photograph upload form with required photo alt text, search/filters, and delete confirmation.
3. **Learning Workspace** — Simplified notes, textbook source citations, Tamil/English switching, Web Speech audio controls, high-contrast interactive SVG circuit diagrams, and screen-reader spatial walkthroughs.
4. **Assessment Workspace** — Basic, intermediate, and advanced questions with keyboard radio groups, read-aloud button, and dual-coded feedback.
5. **Adaptive Learning Workspace** — Diagnosed difficulties, switchable alternative explanation styles (Analogy, Step-by-Step, Formula-First, Tactile/Spatial), and reassessment check.
6. **Progress Dashboard** — Concept mastery (bars and screen-reader table toggle), teaching-method effectiveness table, assessment history, and CSV export.
7. **Accessibility Settings** — Live reading preview, Standard / High Contrast Light / High Contrast Dark modes, text scaling (`100%`–`150%`), spacing, underlines, reduced motion, language defaults, keyboard shortcut guide, and QA state preview (`Normal` / `Loading` / `Error` / `Empty`).

## Project Structure

```text
src/
  components/
    circuits/CircuitDiagram.tsx
    layout/AppShell.tsx
    ui/AccessibleDialog.tsx
    ui/ProgressBar.tsx
    ui/StateFeedback.tsx
  context/AccessibilityContext.tsx
  data/demoData.ts
  hooks/useSpeechPlayback.ts
  screens/
    AccessibilitySettingsScreen.tsx
    AdaptiveWorkspaceScreen.tsx
    AssessmentWorkspaceScreen.tsx
    DashboardScreen.tsx
    LearningWorkspaceScreen.tsx
    MaterialLibraryScreen.tsx
    ProgressDashboardScreen.tsx
  services/
    apiClient.ts
    config.ts
    learnMateApi.ts
    supabasePlaceholder.ts
  types/learnmate.ts
```

## Planned FastAPI Endpoints

- `GET /api/v1/dashboard`
- `GET /api/v1/documents`
- `POST /api/v1/documents`
- `DELETE /api/v1/documents/{document_id}`
- `GET /api/v1/lessons/{topic_id}`
- `GET /api/v1/assessments`
- `POST /api/v1/assessments/submit`
- `GET /api/v1/diagnoses`
- `POST /api/v1/adapt/reassess`
- `GET /api/v1/progress`
- `GET /api/v1/preferences`
- `PUT /api/v1/preferences`
