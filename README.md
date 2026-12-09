# CertVerify · BUU CWIE

**Cooperative Education & Certificate Verification System (MOOC & CAT)** for the Faculty of Informatics, Burapha University.

CertVerify streamlines certificate verification, MOOC hour accumulation tracking, Credit Accumulation and Transfer (CAT) course mapping, and REG data export across five role-based workspaces.

> **Current Status:** Interactive frontend prototype built with Next.js App Router. State is initialized from mock datasets (`lib/cwie-data.ts`) and persisted locally in browser `localStorage` (`buu_cwie_certverify_v1`).

---

## Features & Role-Based Workspaces

Entry starts at the simulated **BUU SSO** login screen (`app/page.tsx` and `app/login/page.tsx`) with PDPA notice acknowledgment, then routes into the selected role workspace (`components/CwieApp.tsx`):

| Role | Workspace | Key Capabilities |
| :--- | :--- | :--- |
| **Student** | `components/StudentWorkspace.tsx` | View accumulated prep/academic hours and online caps, submit certificates with simulated OCR/Verify URL pre-check, track verification status, resubmit returned documents, and file appeals. |
| **Officer** | `components/OfficerWorkspace.tsx` | Review certificate queue (QR/OCR pre-check), approve/return/escalate submissions, configure hour criteria & standard course mappings, import REG rosters, and export `REG_CWIE_2569.csv`. |
| **Reviewer** | `components/ReviewerWorkspace.tsx` | Evaluate non-standard course mappings & CAT credit transfers, process post-deadline appeals, and monitor student/at-risk progress. |
| **Executive** | `components/ExecutiveWorkspace.tsx` | View faculty-wide and major-level completion analytics and execute final sign-off to lock data for REG export. |
| **Admin** | `components/AdminWorkspace.tsx` | Manage multi-role RBAC users & simulated BUU SSO sync, configure Trusted Issuers / OCR templates, and inspect the system Audit Log. |

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, standalone output)
- **UI Library:** [React 19](https://react.dev/) & [TypeScript 5](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/postcss`), `tw-animate-css`
- **Icons & Motion:** [`lucide-react`](https://lucide.dev/), [`motion`](https://motion.dev/)
- **Typography:** `Noto Sans Thai`, `Sarabun`, and `Source Code Pro` via `next/font/google`

---

## Project Structure

```text
.
├── app/
│   ├── icon.svg             # App favicon
│   ├── layout.tsx           # Root layout, fonts, and page metadata
│   ├── globals.css          # Tailwind v4 theme tokens and base styles
│   ├── page.tsx             # Home entry (BUU SSO login -> workspace)
│   └── login/page.tsx       # Dedicated login route
├── components/
│   ├── CwieApp.tsx          # Main stateful controller & localStorage persistence
│   ├── LoginScreen.tsx      # Simulated BUU SSO + PDPA login screen
│   ├── AppHeader.tsx        # Top navigation bar & role switcher
│   ├── StudentWorkspace.tsx
│   ├── OfficerWorkspace.tsx
│   ├── ReviewerWorkspace.tsx
│   ├── ExecutiveWorkspace.tsx
│   ├── AdminWorkspace.tsx
│   ├── StatusBadge.tsx      # Role icons & certificate status badges
│   └── UiPrimitives.tsx     # Shared Modal, Toast, and Footer components
├── hooks/
│   └── use-mobile.ts
├── lib/
│   ├── cwie-data.ts         # Types, roles, and initial mock data
│   └── utils.ts
├── design/                  # Original HTML design references
├── .env.example             # Environment variable template (for future API integration)
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**

### Installation & Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. *(Optional)* Copy `.env.example` to `.env.local` if integrating server-side Gemini API calls later (not required for the current client-side prototype):

   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the repository |
| `npm run clean` | Clean Next.js build artifacts (`next clean`) |

Write by Gemini 4 Hydrogen