# 🛡️ TrueDebt — Education Loan Reality Check

> **Clarity • Audit • Freedom** — Real repayment cost, moratorium compounding, hidden bank charges, and AI-powered sanction letter auditing in one clean fintech app.

---

## ✨ Key Features

- **📊 Interactive Loan Simulator (`/`)**
  - Adjust principal, interest rate, tenure, moratorium period, processing fee, forex markup, and insurance add-ons in real time.
  - Toggle between **Defer Interest** vs **Pay During Study** to instantly see how moratorium compounding affects your total outflow.
  - Visual **True Outflow Breakdown** (gradient pillars) and **Loan Health Ratios** (glowing ring gauges).

- **🏦 Bank & Study Presets**
  - One-click **Quick Presets** in the sidebar: *MS in USA (₹50L)*, *UK Masters (₹35L)*, and *India MBA (₹22L)*.
  - **Bank Preset Dropdown** with approximate illustrative benchmarks for *SBI Global Ed-Vantage*, *HDFC Credila*, *Avanse Financial*, *ICICI Bank Education Loan*, and *Prodigy Finance*.

- **📄 AI Sanction Letter Auditor (`/analyzer`)**
  - Private browser-side PDF text extraction — upload your loan offer letter directly.
  - Powered by **OpenRouter API** to catch floating-rate spreads, moratorium compounding traps, mandatory insurance, and hidden penalties.
  - Save and compare multiple bank offers side-by-side in a clean **Risk Score** table.

- **🔗 Seamless Analyzer → Simulator Flow**
  - Click **"Open in Simulator"** (or **Simulate** on any saved audit) to pass extracted loan terms via URL search params and auto-populate the calculator.

- **📤 Save & Share Reports (`/s/[slug]`)**
  - Save any loan simulation to **Supabase** and generate a unique shareable link in one click.

---

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS (Dark Glassmorphism UI) |
| **Database** | Supabase (PostgreSQL — `shared_reports`, `audit_reports`) |
| **AI Auditing** | OpenRouter API |
| **Icons** | Lucide React |
| **Deployment** | Vercel |

---

## 📁 Project Structure

```text
TrueDebt/
├── app/
│   ├── api/
│   │   ├── analyze/     # AI PDF clause auditing endpoint
│   │   ├── audits/      # Save / fetch / delete audit reports (Supabase)
│   │   ├── fx/          # Currency / FX helper route
│   │   └── share/       # Generate shareable loan reports (Supabase)
│   ├── analyzer/        # AI Sanction Letter Auditor page
│   ├── s/[slug]/        # Dynamic shared report view
│   └── page.tsx         # Main Loan Reality Check Simulator
├── components/          # Sidebar, KpiCards, LoanInputs, RedFlagReport, etc.
├── lib/                 # Math calculations, formatting & PDF parsing utils
└── types/               # TypeScript definitions



👩‍💻 Built By
Raksha Narware — Full-Stack Engineer

🔗 GitHub: @Raksha074