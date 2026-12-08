# Shivam Kashyap — Portfolio Build Status & Brief Summary

## 1. Reference Study & Visual Tokens
- **Palette (warm alabaster & ink)**: `#FAFAF8` paper, `#F2F1ED` surface, `#EFEEEA` pill, `#0F0F0F` ink, `#3A3A37` soft ink, `#5A5A56` accessible muted text (WCAG AA on light surfaces), `#2F9E5B` / `#227945` status accent, and `#B91C1C` / `#FEF2F2` / `#7F1D1D` accessible fallback alert tokens.
- **Typography**: `Space Grotesk` (500–700) for display headings, `Inter` (400–800 + true italics inside `.font-display em`) for editorial contrast and body copy, and `JetBrains Mono` (400–500) for technical indices and route metadata.
- **Motion System**: DPR-scaled HTML5 Canvas interactive halftone dot-matrix (`HalftoneCanvas.tsx`), GSAP + ScrollTrigger masked `clipPath` reveals, Lenis smooth scroll synced to `gsap.ticker`, frosted-glass floating pill navbar with sliding scroll-spy thumb, and `prefers-reduced-motion` fallbacks throughout.

---

## 2. What Was Built & Populated From Your Resume
### A. Full Portfolio Landing Page (`http://localhost:5173/`)
Populated with **Shivam Kashyap's** verified details from the uploaded resume PDF in [portfolio.ts](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/data/portfolio.ts):
- **Identity & Contact**: Shivam Kashyap (`Faridabad, Haryana, India`, `shivamkashyap0204@gmail.com`, `+91-8447892334`, `github.com/Atom0204`, `linkedin.com/in/shivam020404`, JIIT Noida B.Tech ECE `Aug 2023 – May 2027`, CGPA `8.5/10.0`).
- **Hero + Halftone Canvas**: Editorial headline tailored to scalable backend/full-stack & AI/ML engineering with the cursor-reactive halftone dot field and single primary CTA (`Explore selected work`).
- **Engineering Approach & Motion Lab**: 3 engineering pillars grounded in tenant isolation, low-latency I/O, and graceful fallbacks, paired with the interactive cubic-bezier Timing Lab.
- **Selected Work & Detail Drawer**: 4 real systems with custom interactive SVG/Canvas previews and architecture breakdowns:
  1. **SAHYATRI** — Real-Time IoT & CV Monitoring System (`Python, YOLOv8, OpenCV, Raspberry Pi`, BitBox 5.0 1st Place Winner, `95%` accuracy on `1000+` test images, `<100ms` latency).
  2. **Nutri-Vision** — Multi-Modal Nutrition Analysis Platform (`FastAPI, Flask, Python, NLP`, `500+` users, `<500ms` latency, 4 external APIs with confidence scoring & fallback logic).
  3. **DigiFlute Tenant APIs** — Multi-Tenant SaaS Backend (`PHP, MongoDB, JWT, OWASP RBAC`, `10–12` REST APIs, `20+` scoped endpoints, tenant isolation & quota enforcement).
  4. **AI Math Expression Solver** — Vision & Symbolic Engine (`Flask, OpenCV, CNN, SymPy`, `85%` segmentation & `89%` classification accuracy).
- **Tech Stack Matrix & Kinetic Marquee**: Filterable across `Frontend & Motion`, `Backend & Security`, `ML / AI & Vision`, and `Cloud & Data`.

### B. "One Section of a Page" Brief (`http://localhost:5173/?view=section`)
- **Component**: [ExperienceProofSection.tsx](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/components/ExperienceProofSection.tsx) (also integrated between `Work` and `Stack` on `/`).
- **Chosen Job**: **Showing verifiable engineering proof** (DigiFlute Backend Developer Intern `Jun–Jul 2026`, BitBox 5.0 `1st Place / 50+ teams`, JIIT Noida `8.5 CGPA`, `132+` LeetCode DSA solutions, and Udemy Blockchain/ML certifications).
- **Constraints Met**: No header or footer in `?view=section`, works from `375px` to `1440px`, real resume copy & metrics, interactive accessible `tablist`/`tabpanel` with arrow-key support, and one clear CTA (`Open Live Ops Console`).

### C. "One App Screen" Brief (`http://localhost:5173/?view=app`)
- **Component**: [AppScreenPreview.tsx](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/components/AppScreenPreview.tsx).
- **Main Task**: **Multi-Service API & Edge Pipeline Monitor (`SHIVAM.DEV // OPS CONSOLE`)** for inspecting real project endpoints, p95 latencies, and health payloads.
- **Primary Action**: **`Run Health Probe`** dark pill button in the top-right bar.
- **States Implemented**: `live` (realistic timestamps, routes, and JSON health payloads), `loading` (animated skeleton rows + `aria-busy`), `empty` (filter/search empty state with `Reset filters` recovery and coordinated inspector state), and `error` (`503 Upstream Timeout` on Nutritionix demonstrating Nutri-Vision's USDA fallback logic + `Retry Probe`).
- **Viewport Fit**: Sized to `1440×900` and dynamically scaled via a sized layout wrapper (`transform: scale(...)`) so the entire screen fits cleanly inside the browser window without vertical or horizontal scrollbars.

---

## 3. What Could Not Be Done / Optional Next Items
1. **Automated Browser Opening**: The `chrome_devtools` MCP server was unavailable in this session, so the agent could not launch Chrome or capture screenshots directly. The local Vite server is running live at `http://localhost:5173/` (along with `?view=section` and `?view=app`).
2. **Downloadable Resume PDF & Per-Project Demo Links**:
   - Currently the GitHub links point to `https://github.com/Atom0204` and the Proof/Resume action scrolls to `#proof`. Drop your compiled PDF at `public/resume.pdf` (and update `resumeUrl: '/resume.pdf'` plus individual `repoUrl` / `demoUrl` strings in [portfolio.ts](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/data/portfolio.ts)) whenever ready.
3. **Optional Project Media / Custom 3D**:
   - If you have live screenshots or demo `.mp4`/`.webm` clips of SAHYATRI, Nutri-Vision, or the Math Solver—or want a Three.js/WebGL 3D centerpiece—we can swap them into [ProjectVisual.tsx](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/components/ProjectVisual.tsx) and [Hero.tsx](file:///c:/Users/shiva/Desktop/PORTFOLIO/src/components/Hero.tsx).
