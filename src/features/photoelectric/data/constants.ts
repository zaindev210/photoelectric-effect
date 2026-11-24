export const CONSTANTS = {
  h: 6.62607015e-34,      // Planck's constant (J·s)
  c: 2.99792458e8,        // Speed of light in vacuum (m/s)
  e: 1.602176634e-19,       // Elementary charge (C)
  m_e: 9.1093837e-31,       // Electron rest mass (kg)
};

// Target emitter metals with exact textbook work functions (φ₀ in eV)
export const TARGET_METALS = [
  {
    id: 'cesium',
    name: 'Cesium (Cs)',
    symbol: 'Cs',
    phi0: 2.14,
    color: '#fbbf24',
    note: 'Lowest work function; responds easily to green, blue, and violet visible light.',
  },
  {
    id: 'sodium',
    name: 'Sodium (Na)',
    symbol: 'Na',
    phi0: 2.28,
    color: '#38bdf8',
    note: 'Classic textbook alkali emitter; responds to blue/violet light (λ₀ ≈ 544 nm).',
  },
  {
    id: 'potassium',
    name: 'Potassium (K)',
    symbol: 'K',
    phi0: 2.30,
    color: '#a78bfa',
    note: 'Photosensitive alkali metal used in laboratory phototubes (λ₀ ≈ 539 nm).',
  },
  {
    id: 'zinc',
    name: 'Zinc (Zn)',
    symbol: 'Zn',
    phi0: 4.30,
    color: '#94a3b8',
    note: 'Requires Ultraviolet (UV) light below 288 nm; insensitive to all visible light.',
  },
  {
    id: 'copper',
    name: 'Copper (Cu)',
    symbol: 'Cu',
    phi0: 4.70,
    color: '#fb923c',
    note: 'High work function metal; requires deep UV radiation below 264 nm.',
  },
];

// 4 Guided Textbook Experiments mapped directly to Topic 18.2 observations
export const GUIDED_EXPERIMENTS = [
  {
    id: 'exp1',
    shortTitle: 'Exp 1: Threshold Frequency (f₀)',
    badge: 'Observation 1',
    metalId: 'zinc',
    wavelengthNm: 400,
    intensity: 100,
    voltage: 1.5,
    compare2x: false,
    compareFreq: false,
    summary:
      'Zinc (φ₀ = 4.30 eV) is hit with 100% bright Violet light (400 nm, hf = 3.10 eV). Even at maximum brightness, ZERO electrons escape because f < f₀! Slide wavelength below 288 nm (UV) to cross f₀.',
  },
  {
    id: 'exp2',
    shortTitle: 'Exp 2: Intensity vs. Current',
    badge: 'Observation 2',
    metalId: 'sodium',
    wavelengthNm: 450,
    intensity: 50,
    voltage: 1.5,
    compare2x: true,
    compareFreq: false,
    summary:
      'Sodium (φ₀ = 2.28 eV) under Blue light (450 nm). Notice on Graph A how doubling intensity (I₁ → I₂ = 2I₁) doubles the saturation photocurrent, while the stopping potential (−Vs) stays identical!',
  },
  {
    id: 'exp3',
    shortTitle: 'Exp 3: Stopping Potential (Vs)',
    badge: 'Observation 3',
    metalId: 'potassium',
    wavelengthNm: 310,
    intensity: 80,
    voltage: -1.55,
    compare2x: false,
    compareFreq: false,
    summary:
      'Potassium (φ₀ = 2.30 eV) under UV light (310 nm, hf = 4.00 eV). The commutator is flipped to Retarding (−V). Watch electrons slow down and turn back mid-tube; click "Snap to Stopping Potential (−Vs)" to reach −1.70 V where I = 0.00 µA.',
  },
  {
    id: 'exp4',
    shortTitle: 'Exp 4: Instantaneous Emission',
    badge: 'Observation 4',
    metalId: 'cesium',
    wavelengthNm: 520,
    intensity: 5,
    voltage: 1.5,
    compare2x: false,
    compareFreq: false,
    summary:
      'Cesium (φ₀ = 2.14 eV) under ultra-dim 5% Green light (520 nm, hf = 2.38 eV). Even with very few photons arriving, electrons eject instantaneously (< 1 ns) with zero classical warm-up delay.',
  },
];

// 5 Interactive PECTAA Board-Style MCQs for Tab 3
export const TEXTBOOK_MCQS = [
  {
    id: 1,
    question:
      'In the photoelectric effect, if the intensity of incident monochromatic light (with f > f₀) is doubled, what happens to the stopping potential (Vs) and photoelectric current (I)?',
    options: [
      'Both stopping potential and current double',
      'Stopping potential remains unchanged, while photoelectric current doubles',
      'Stopping potential doubles, while photoelectric current remains unchanged',
      'Both stopping potential and current remain unchanged',
    ],
    correctIndex: 1,
    explanation:
      'Doubling light intensity doubles the number of photons striking the emitter per second, which doubles the number of emitted photoelectrons (current I). However, each photon still carries the same energy hf, so KE_max = hf − φ₀ and stopping potential Vs = KE_max / e remain unchanged.',
  },
  {
    id: 2,
    question:
      'A metal surface has a work function φ₀ = 4.30 eV (Zinc). Which of the following incident light beams will eject photoelectrons from it?',
    options: [
      '100% intense Red light (λ = 650 nm, E = 1.91 eV)',
      '100% intense Violet light (λ = 400 nm, E = 3.10 eV)',
      'Dim Ultraviolet light (λ = 250 nm, E = 4.96 eV)',
      'Any visible light if shone on the metal for 10 minutes',
    ],
    correctIndex: 2,
    explanation:
      'Photoemission requires a single photon with energy hf ≥ φ₀ (4.30 eV). Only the 250 nm UV photon (4.96 eV) exceeds 4.30 eV. Visible photons (1.91 eV and 3.10 eV) cannot eject electrons regardless of intensity or exposure time.',
  },
  {
    id: 3,
    question:
      'On a graph of maximum kinetic energy (KE_max) versus incident light frequency (f), what does the slope of the straight line represent?',
    options: [
      'Work function of the metal (φ₀)',
      'Threshold frequency (f₀)',
      "Planck's constant (h)",
      'Stopping potential (Vs)',
    ],
    correctIndex: 2,
    explanation:
      "Comparing Einstein's photoelectric equation KE_max = hf − φ₀ with the straight-line equation y = mx + c shows that the slope m equals Planck's constant h (6.63 × 10⁻³⁴ J·s), the x-intercept is f₀, and the y-intercept is −φ₀.",
  },
  {
    id: 4,
    question:
      'What is the physical function of the commutator (reversing key) in the photoelectric apparatus circuit?',
    options: [
      'To convert AC mains into smooth DC voltage',
      'To reverse the polarity of the collector plate between positive (accelerating) and negative (retarding)',
      'To vary the wavelength of light emitted by the source',
      'To heat the cathode so thermionic emission occurs',
    ],
    correctIndex: 1,
    explanation:
      'The commutator reverses the battery connections to the emitter and collector plates so the collector can be made negative relative to the emitter, allowing measurement of the stopping potential Vs.',
  },
  {
    id: 5,
    question:
      'If ultraviolet light of photon energy 5.20 eV falls on Potassium (work function φ₀ = 2.30 eV), what is the stopping potential Vs?',
    options: ['7.50 V', '2.30 V', '2.90 V', '5.20 V'],
    correctIndex: 2,
    explanation:
      'By Einstein’s photoelectric equation: KE_max = hf − φ₀ = 5.20 eV − 2.30 eV = 2.90 eV. Since KE_max = eVs, the stopping potential is Vs = 2.90 V.',
  },
];

