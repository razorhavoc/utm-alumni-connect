# UTM Alumni Tracker (`utm-alumni-connect`)

A responsive single-page **Universiti Teknologi Malaysia (UTM) Career & Impact Directory** built with **100% plain vanilla HTML, CSS, and JavaScript**.

> **SECV2223 Web Programming — Case Study 1** | Group 7 [Money Matters] 2026

---

## Features

- **Responsive Multi-Device Layout**: Built with modern CSS Grid and Flexbox (`css/style.css`) for clean navigation, touch-friendly controls, and readable cards/modals across mobile phones, tablets, and desktops.
- **Hero Impact Overview**: Live counters for total featured alumni, represented UTM faculties, and alumni open to mentoring.
- **Search & Multi-Criteria Filtering**:
  - Instant keyword search across name, role, company, academic programme, and impact summary.
  - Dynamic dropdown filters for **Faculty**, **Industry**, **Location**, and **Graduation Year**, plus an **Open to Mentor Only** checkbox.
  - Paginated directory grid (`6` cards per batch with **View More** expansion).
- **Career & Impact Detail Modal**: Inspect full graduate profiles, key achievements, UTM contributions, and submit a validated mentorship/connection inquiry.
- **Register as Alumni Modal**:
  - Accessible modal form matching the `data/alumni.json` schema.
  - Sequential auto-generated IDs (`ALM-001`, `ALM-002`, ..., `ALM-016`, etc.).
  - Dynamic **Faculty** and **Industry** dropdowns with an **Other (Specify)** text input option.
  - **Live Avatar Preview**: Automatically generates `https://api.dicebear.com/11.x/initial-face/svg?seed={INITIALS}` in real time from the uppercase first letter of each word in the entered name (e.g., `"Aisyah Binti Rahman"` → `ABR`).
  - Parses comma-separated or multi-line achievements into an array of strings and includes an **Open to Mentoring** toggle switch.
- **Temporary In-Memory Session Storage**:
  - Baseline records are loaded from `data/alumni.json` into an in-memory JavaScript array.
  - Newly registered profiles immediately appear in the live directory and update all stats and filter dropdowns for the current session.
  - No `localStorage`, `sessionStorage`, or backend writes are used—newly added profiles automatically reset on page refresh or tab close.

---

## Project Structure

```text
utm-alumni-connect/
├── css/
│   └── style.css          # Responsive Flexbox/Grid styling, UTM theme & modal UI
├── data/
│   └── alumni.json        # Baseline sample alumni records (15 profiles)
├── js/
│   └── app.js             # Filtering, pagination, modals, live avatar preview & in-memory state
├── index.html             # Single-page directory & modal markup
├── server.js              # Lightweight Express static file server (port 3000)
├── package.json           # Scripts and Express dependency for local/preview hosting
├── LICENSE
└── README.md
```

---

## Alumni JSON Schema (`data/alumni.json`)

Each alumni entry follows this structure:

```json
{
  "id": "ALM-001",
  "name": "Aisyah Binti Rahman",
  "faculty": "Faculty of Computing",
  "programme": "Bachelor of Computer Science (Network & Security)",
  "gradYear": 2019,
  "role": "Senior Cloud Security Engineer",
  "company": "Grab",
  "industry": "Technology",
  "location": "Kuala Lumpur, Malaysia",
  "impactSummary": "Architected zero-trust cloud infrastructure protecting regional digital payment pipelines across Southeast Asia.",
  "achievements": [
    "Led PCI-DSS security automation initiative (2024)",
    "Keynote Speaker at CyberDSA Kuala Lumpur (2025)",
    "UTM Dean's List & Best Final Year Project Award (2019)"
  ],
  "openToMentor": true,
  "avatar": "https://api.dicebear.com/11.x/initial-face/svg?seed=AR&backgroundColor=5c001f"
}
```

---

## Running Locally

Because `js/app.js` fetches `data/alumni.json` via `fetch()`, serve the project over HTTP rather than opening `index.html` directly via `file://`.

### Option 1: Included Node/Express Static Server

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

### Option 2: Any Static HTTP Server

You can also use VS Code **Live Server** or Python's built-in HTTP server:

```bash
python3 -m http.server 3000
```