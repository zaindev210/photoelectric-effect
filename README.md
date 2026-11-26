# Photoelectric Effect Interactive Lab

An interactive, browser-based physics simulation demonstrating **Einstein's Quantum Theory of Light** and the **Photoelectric Effect**, built with React, Vite, and Tailwind CSS. Designed for classroom demonstrations and self-paced exploration aligned with the **PECTAA Inter Part-2 (Class 12) Physics** curriculum (Chapter 18: *Atomic and Quantum Physics*).

**Live Simulation:** [https://zaindev210.github.io/photoelectric-effect/](https://zaindev210.github.io/photoelectric-effect/)

---

## Features

- **Interactive Vacuum Phototube Apparatus:** Real-time visualization of incident photons striking a photosensitive emitter plate, ejecting photoelectrons across an evacuated tube toward the collector anode.
- **Adjustable Experimental Controls:**
  - **Wavelength ($\lambda$) / Frequency ($f$):** Sweep across the electromagnetic spectrum from infrared to ultraviolet to observe the threshold frequency ($f_0$) cutoff in real time.
  - **Light Intensity ($I$):** Increase or decrease photon flux and observe its direct effect on photocurrent saturation without changing maximum electron kinetic energy ($K_{\max}$).
  - **Collector Voltage ($V$):** Apply accelerating or retarding potentials to measure the exact **stopping potential ($V_0$)**.
  - **Target Cathode Metals:** Switch between metals (such as Cesium, Potassium, Sodium, Zinc, and Platinum) with distinct work functions ($\phi$).
- **Live Quantitative Graphs:** Dynamic $I\text{--}V$ (Photocurrent vs. Collector Voltage) and $K_{\max}\text{--}f$ (Maximum Kinetic Energy vs. Frequency) plots for verifying Planck's constant ($h$) from the slope.
- **Classical vs. Quantum Comparison:** Side-by-side conceptual breakdown contrasting wave-theory predictions against Einstein's photon model.
- **Textbook Notes & Self-Test:** PECTAA syllabus summary equations, definitions, and interactive practice questions for exam preparation.

---

## Physics Equations Modeled

| Quantity | Formula | Description |
| :--- | :--- | :--- |
| **Photon Energy** | $E = hf = \frac{hc}{\lambda}$ | Energy of a single incident quantum of light |
| **Einstein's Photoelectric Equation** | $K_{\max} = hf - \phi$ | Maximum kinetic energy of emitted photoelectrons |
| **Work Function** | $\phi = hf_0 = \frac{hc}{\lambda_0}$ | Minimum energy required to liberate an electron from the metal surface |
| **Stopping Potential** | $eV_0 = K_{\max} = hf - \phi$ | Reverse voltage required to halt the most energetic photoelectrons |

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS
- **Icons:** Lucide React & Custom SVG Favicon
- **Deployment:** GitHub Pages via GitHub Actions

---

## Project Structure

```text
photoelectric-effect/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Pages CI/CD pipeline
├── public/
│   └── favicon.svg             # Custom photon & photoelectron vector icon
├── src/
│   ├── app/
│   │   └── App.jsx             # Root application shell and tab navigation
│   ├── features/
│   │   └── photoelectric/
│   │       ├── components/     # Simulation canvas, controls, graphs, and study tabs
│   │       ├── data/           # Target metal work functions and quiz bank
│   │       ├── hooks/          # Physics state and animation loop hooks
│   │       └── utils/          # Quantum equation solvers and unit converters
│   ├── shared/
│   │   └── components/icons/   # Reusable UI iconography
│   ├── main.jsx                # React DOM entry point
│   └── styles.css              # Tailwind CSS directives and theme tokens
├── index.html
├── package.json
└── vite.config.js
