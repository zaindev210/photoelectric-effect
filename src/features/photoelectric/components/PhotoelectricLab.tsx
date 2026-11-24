import React, { useCallback, useMemo, useState } from 'react';
import { CONSTANTS, GUIDED_EXPERIMENTS, TARGET_METALS } from '../data/constants';
import { computePhotocurrent, wavelengthToOptical } from '../utils/physics';
import { IconBolt, IconBook, IconScale, IconSpark } from '../../../shared/components/icons/Icons';
import { PhotocellCanvas } from './PhotocellCanvas';
import { TextbookGraphs } from './TextbookGraphs';
import { ClassicalVsQuantumView } from './ClassicalVsQuantumView';
import { TextbookNotesAndQuiz } from './TextbookNotesAndQuiz';
export default function App() {
  const [activeTab, setActiveTab] = useState('lab'); // 'lab' | 'theory' | 'notes'
  const [activePresetId, setActivePresetId] = useState('exp1');

  // Core Lab Parameters
  const [metalId, setMetalId] = useState('zinc');
  const [wavelengthNm, setWavelengthNm] = useState(400);
  const [intensity, setIntensity] = useState(100);
  const [voltage, setVoltage] = useState(1.5);

  // Graph A comparison toggles
  const [compare2x, setCompare2x] = useState(false);
  const [compareFreq, setCompareFreq] = useState(false);

  const metal = useMemo(
    () => TARGET_METALS.find((m) => m.id === metalId) || TARGET_METALS[3],
    [metalId]
  );

  // Exact quantum calculations for current state
  const physics = useMemo(() => {
    const lambdaM = wavelengthNm * 1e-9;
    const freqHz = CONSTANTS.c / lambdaM;
    const freq14 = freqHz / 1e14;
    const photonEnergyJ = CONSTANTS.h * freqHz;
    const photonEnergyEv = photonEnergyJ / CONSTANTS.e;

    const phi0Ev = metal.phi0;
    const thresholdFreqHz = (phi0Ev * CONSTANTS.e) / CONSTANTS.h;
    const thresholdFreq14 = thresholdFreqHz / 1e14;
    const thresholdWavelengthNm = (CONSTANTS.c / thresholdFreqHz) * 1e9;

    const isEmitting = photonEnergyEv >= phi0Ev && intensity > 0;
    const keMaxEv = Math.max(0, photonEnergyEv - phi0Ev);
    const stoppingPotentialV = keMaxEv; // Vs = KE_max / e (in Volts)
    const energyDeficitEv = Math.max(0, phi0Ev - photonEnergyEv);

    const currentMicroAmp = computePhotocurrent(
      voltage,
      isEmitting,
      stoppingPotentialV,
      intensity
    );

    // 3 Textbook Cases classification
    let caseNumber = 1;
    if (photonEnergyEv < phi0Ev - 0.025) caseNumber = 1;
    else if (Math.abs(photonEnergyEv - phi0Ev) <= 0.025) caseNumber = 2;
    else caseNumber = 3;

    return {
      freqHz,
      freq14,
      photonEnergyJ,
      photonEnergyEv,
      phi0Ev,
      thresholdFreq14,
      thresholdWavelengthNm,
      isEmitting,
      keMaxEv,
      stoppingPotentialV,
      energyDeficitEv,
      currentMicroAmp,
      caseNumber,
      optical: wavelengthToOptical(wavelengthNm),
    };
  }, [wavelengthNm, metal, intensity, voltage]);

  const applyPreset = useCallback((exp) => {
    setActivePresetId(exp.id);
    setMetalId(exp.metalId);
    setWavelengthNm(exp.wavelengthNm);
    setIntensity(exp.intensity);
    setVoltage(exp.voltage);
    setCompare2x(exp.compare2x);
    setCompareFreq(exp.compareFreq);
  }, []);

  const handleTogglePolarity = useCallback(() => {
    setVoltage((v) => {
      if (Math.abs(v) < 0.05) return -1.0;
      return Number((-v).toFixed(2));
    });
  }, []);

  const activeExperiment = useMemo(
    () => GUIDED_EXPERIMENTS.find((e) => e.id === activePresetId),
    [activePresetId]
  );

  // Threshold marker position on wavelength slider (200 nm to 700 nm)
  const thresholdSliderPct = useMemo(() => {
    const clamped = Math.max(200, Math.min(700, physics.thresholdWavelengthNm));
    return ((clamped - 200) / (700 - 200)) * 100;
  }, [physics.thresholdWavelengthNm]);

  // Energy budget bar percentages
  const budgetWidths = useMemo(() => {
    const scaleMax = Math.max(6.5, physics.photonEnergyEv, physics.phi0Ev);
    if (physics.photonEnergyEv >= physics.phi0Ev) {
      return {
        phiPct: (physics.phi0Ev / scaleMax) * 100,
        kePct: (physics.keMaxEv / scaleMax) * 100,
        deficitPct: 0,
      };
    }
    return {
      phiPct: (physics.photonEnergyEv / scaleMax) * 100,
      kePct: 0,
      deficitPct: (physics.energyDeficitEv / scaleMax) * 100,
    };
  }, [physics]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* ====================================================================
          1. HEADER & 3 TOP-LEVEL VIEW NAVIGATION TABS
         ==================================================================== */}
      <header className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border-b border-slate-800 px-4 py-3 sm:px-6 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-[1620px] mx-auto flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                PECTAA Class 12 • Ch. 18 • Topic 18.2
              </span>
              <span className="text-xs font-mono text-emerald-300">
                hf = φ₀ + KE_max = hf₀ + eVs
              </span>
            </div>
            <h1 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-white">
              Photoelectric Effect Interactive Lab — PECTAA Class 12 Physics (Ch. 18, Topic 18.2)
            </h1>
          </div>

          {/* 3 Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5 bg-slate-950/90 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('lab')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'lab'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconBolt className="w-3.5 h-3.5" />
              <span>1. Interactive Lab &amp; Apparatus</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('theory')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'theory'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconScale className="w-3.5 h-3.5" />
              <span>2. Classical vs. Quantum Theory</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                activeTab === 'notes'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <IconBook className="w-3.5 h-3.5" />
              <span>3. Textbook Notes &amp; Self-Test</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT WORKSPACE
         ==================================================================== */}
      <main className="flex-1 max-w-[1620px] w-full mx-auto p-3 sm:p-5 space-y-4">
        {activeTab === 'lab' && (
          <>
            {/* 2. GUIDED TEXTBOOK EXPERIMENTS BAR */}
            <section className="bg-slate-900/95 border border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-lg space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <IconSpark className="w-4 h-4 text-amber-400" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Guided Textbook Experiments (Topic 18.2 Observations)
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Click an experiment to load its textbook setup
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {GUIDED_EXPERIMENTS.map((exp) => {
                  const selected = activePresetId === exp.id;
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => applyPreset(exp)}
                      className={`text-left p-2.5 rounded-xl border transition ${
                        selected
                          ? 'bg-indigo-500/20 border-indigo-400 text-white shadow-md shadow-indigo-500/10'
                          : 'bg-slate-950 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono mb-0.5">
                        <span className={selected ? 'text-indigo-300 font-bold' : 'text-slate-400'}>
                          {exp.badge}
                        </span>
                        {exp.id === 'exp4' && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                            Lag &lt; 1 ns
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold">{exp.shortTitle}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Experiment Student Guidance Banner */}
              {activeExperiment && (
                <div className="bg-slate-950 border border-indigo-500/30 rounded-lg px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-200">
                  <p className="leading-relaxed">
                    <strong className="text-indigo-300">{activeExperiment.shortTitle}: </strong>
                    {activeExperiment.summary}
                  </p>
                  {activeExperiment.id === 'exp1' && wavelengthNm >= 288 && (
                    <button
                      type="button"
                      onClick={() => setWavelengthNm(250)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-mono text-[11px] font-semibold transition"
                    >
                      Cross f₀ (Try 250 nm UV)
                    </button>
                  )}
                  {activeExperiment.id === 'exp4' && (
                    <div className="shrink-0 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 font-mono text-[11px] text-emerald-300">
                      Response Time: <strong>0.4 ns (&lt; 1 ns)</strong>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* MAIN LAB GRID: LEFT 8 COLS (APPARATUS + EQUATION + GRAPHS) & RIGHT 4 COLS (CONTROLS) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <div className="xl:col-span-8 flex flex-col gap-4">
                {/* 3. REALISTIC TEXTBOOK PHOTOCELL APPARATUS CANVAS */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        Photocell Apparatus &amp; Commutator Circuit
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
                      <span>
                        Emitter C: <strong style={{ color: metal.color }}>{metal.name}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Threshold λ₀: <strong className="text-amber-300">{Math.round(physics.thresholdWavelengthNm)} nm</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Response Lag: <strong className="text-emerald-300">&lt; 1 ns</strong>
                      </span>
                    </div>
                  </div>

                  <PhotocellCanvas
                    physics={physics}
                    metal={metal}
                    intensity={intensity}
                    voltage={voltage}
                    wavelengthNm={wavelengthNm}
                    onTogglePolarity={handleTogglePolarity}
                  />
                </div>

                {/* 4. EINSTEIN'S PHOTOELECTRIC EQUATION LIVE VISUALIZER */}
                <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Einstein&apos;s Photoelectric Equation Live Visualizer
                    </h2>
                    <div className="font-mono text-xs sm:text-sm bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
                      <span style={{ color: physics.optical.rgb }} className="font-bold">
                        hf ({physics.photonEnergyEv.toFixed(2)} eV)
                      </span>
                      <span className="text-slate-400"> = </span>
                      <span className="text-amber-300 font-bold">
                        φ₀ ({physics.phi0Ev.toFixed(2)} eV)
                      </span>
                      <span className="text-slate-400"> + </span>
                      <span className="text-emerald-300 font-bold">
                        KE_max ({physics.keMaxEv.toFixed(2)} eV)
                      </span>
                    </div>
                  </div>

                  {/* Proportional Energy Budget Bar */}
                  <div className="space-y-1.5">
                    <div className="h-7 w-full rounded-lg bg-slate-950 border border-slate-800 p-1 flex items-center gap-1 overflow-hidden">
                      {/* Work Function Portion */}
                      <div
                        style={{ width: `${Math.max(8, budgetWidths.phiPct)}%` }}
                        className="h-full rounded bg-amber-500/85 text-slate-950 font-mono font-bold text-[10px] sm:text-[11px] flex items-center justify-center px-2 truncate transition-all duration-150"
                      >
                        {physics.photonEnergyEv >= physics.phi0Ev
                          ? `Work Function φ₀ = ${physics.phi0Ev.toFixed(2)} eV`
                          : `Photon hf = ${physics.photonEnergyEv.toFixed(2)} eV`}
                      </div>

                      {/* Leftover KE_max Portion OR Deficit Portion */}
                      {physics.photonEnergyEv >= physics.phi0Ev ? (
                        budgetWidths.kePct > 1 && (
                          <div
                            style={{ width: `${budgetWidths.kePct}%` }}
                            className="h-full rounded bg-emerald-500/85 text-slate-950 font-mono font-bold text-[10px] sm:text-[11px] flex items-center justify-center px-2 truncate transition-all duration-150"
                          >
                            KE_max = {physics.keMaxEv.toFixed(2)} eV
                          </div>
                        )
                      ) : (
                        <div
                          style={{ width: `${Math.max(14, budgetWidths.deficitPct)}%` }}
                          className="h-full rounded bg-rose-500/25 border border-dashed border-rose-400 text-rose-200 font-mono font-bold text-[10px] sm:text-[11px] flex items-center justify-center px-2 truncate transition-all duration-150"
                        >
                          Deficit: −{physics.energyDeficitEv.toFixed(2)} eV
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap justify-between text-[11px] font-mono text-slate-400">
                      <span>Incoming Photon Energy: hf = {physics.photonEnergyEv.toFixed(2)} eV</span>
                      <span>
                        Stopping Potential: Vs = KE_max / e ={' '}
                        <strong className="text-rose-300">{physics.stoppingPotentialV.toFixed(2)} V</strong>
                      </span>
                    </div>
                  </div>

                  {/* 3-Case Textbook Status Banner */}
                  <div
                    className={`rounded-lg px-3.5 py-2 border text-xs font-medium flex flex-wrap items-center justify-between gap-2 ${
                      physics.caseNumber === 1
                        ? 'bg-rose-950/35 border-rose-500/40 text-rose-200'
                        : physics.caseNumber === 2
                        ? 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                        : 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
                    }`}
                  >
                    <span>
                      {physics.caseNumber === 1 &&
                        'Case 1 (f < f₀): No Emission — Photon energy is less than the metal work function (hf < φ₀).'}
                      {physics.caseNumber === 2 &&
                        'Case 2 (f = f₀): Threshold Point — Electron barely escapes the surface with KE_max ≈ 0 eV.'}
                      {physics.caseNumber === 3 &&
                        `Case 3 (f > f₀): Photoemission Active — Excess photon energy becomes KE_max = ${physics.keMaxEv.toFixed(2)} eV (= eVs).`}
                    </span>
                    <span className="font-mono text-[11px] opacity-90">
                      f = {physics.freq14.toFixed(2)}×10¹⁴ Hz vs. f₀ = {physics.thresholdFreq14.toFixed(2)}×10¹⁴ Hz
                    </span>
                  </div>
                </section>

                {/* 6. DUAL INTERACTIVE TEXTBOOK GRAPHS */}
                <TextbookGraphs
                  physics={physics}
                  intensity={intensity}
                  voltage={voltage}
                  wavelengthNm={wavelengthNm}
                  compare2x={compare2x}
                  setCompare2x={setCompare2x}
                  compareFreq={compareFreq}
                  setCompareFreq={setCompareFreq}
                />
              </div>

              {/* 5. STUDENT-FRIENDLY LAB CONTROLS PANEL (RIGHT 4 COLS) */}
              <aside className="xl:col-span-4 flex flex-col gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Apparatus Controls
                    </h2>
                    <button
                      type="button"
                      onClick={() => applyPreset(GUIDED_EXPERIMENTS[1])}
                      className="text-[11px] font-mono text-slate-400 hover:text-indigo-300 underline"
                    >
                      Reset Default
                    </button>
                  </div>

                  {/* Control 1: Target Metal Selector (Cathode C) */}
                  <div className="space-y-2">
                    <label
                      htmlFor="cathodeMetalSelect"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      1. Target Emitter Metal (Cathode C)
                    </label>
                    <select
                      id="cathodeMetalSelect"
                      value={metalId}
                      onChange={(e) => setMetalId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-400"
                    >
                      {TARGET_METALS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} — φ₀ = {m.phi0.toFixed(2)} eV
                        </option>
                      ))}
                    </select>

                    {/* Metal Threshold Constants Readout */}
                    <div className="grid grid-cols-3 gap-1.5 font-mono text-center bg-slate-950 border border-slate-800 rounded-lg p-2">
                      <div>
                        <div className="text-[9px] text-slate-400">Work Func. φ₀</div>
                        <div className="text-xs font-bold text-amber-300">
                          {physics.phi0Ev.toFixed(2)} eV
                        </div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-400">Threshold f₀</div>
                        <div className="text-xs font-bold text-cyan-300">
                          {physics.thresholdFreq14.toFixed(2)}×10¹⁴
                        </div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-400">Cutoff λ₀</div>
                        <div className="text-xs font-bold text-emerald-300">
                          {Math.round(physics.thresholdWavelengthNm)} nm
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{metal.note}</p>
                  </div>

                  {/* Control 2: Incident Light Wavelength (200 nm to 700 nm) + Threshold Pin */}
                  <div className="space-y-2 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="wavelengthSlider" className="font-semibold text-slate-200">
                        2. Incident Light Wavelength (λ)
                      </label>
                      <span
                        className="font-mono font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800"
                        style={{ color: physics.optical.rgb }}
                      >
                        {wavelengthNm} nm
                      </span>
                    </div>

                    <input
                      id="wavelengthSlider"
                      type="range"
                      min={200}
                      max={700}
                      step={1}
                      value={wavelengthNm}
                      onChange={(e) => setWavelengthNm(Number(e.target.value))}
                      className="w-full accent-indigo-400 cursor-pointer"
                    />

                    {/* Rainbow Spectrum Bar with Threshold Pin λ₀ */}
                    <div className="relative pt-1 pb-4">
                      <div
                        className="h-2.5 w-full rounded-full border border-slate-700"
                        style={{
                          background:
                            'linear-gradient(to right, #7c3aed 0%, #6366f1 36%, #3b82f6 50%, #10b981 66%, #eab308 80%, #ef4444 100%)',
                        }}
                      />
                      {/* Vertical Threshold Pin λ₀ */}
                      <div
                        style={{ left: `${thresholdSliderPct}%` }}
                        className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                      >
                        <div className="w-0.5 h-4 bg-amber-300 shadow-[0_0_6px_#fbbf24]" />
                        <span className="text-[9px] font-mono font-bold text-amber-300 bg-slate-950/90 px-1 rounded border border-amber-500/40 whitespace-nowrap">
                          λ₀={Math.round(physics.thresholdWavelengthNm)}nm
                        </span>
                      </div>
                    </div>

                    {/* Live Frequency & Photon Energy Readouts */}
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs bg-slate-950 border border-slate-800 rounded-lg p-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Frequency (f = c/λ)</span>
                        <strong className="text-sky-300">
                          {physics.freq14.toFixed(2)} × 10¹⁴ Hz
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Photon Energy (hf)</span>
                        <strong style={{ color: physics.optical.rgb }}>
                          {physics.photonEnergyEv.toFixed(2)} eV
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Control 3: Light Intensity (Brightness) */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="intensitySlider" className="font-semibold text-slate-200">
                        3. Light Intensity (Brightness)
                      </label>
                      <span className="font-mono font-bold text-amber-300">{intensity}%</span>
                    </div>
                    <input
                      id="intensitySlider"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={intensity}
                      onChange={(e) => setIntensity(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <p className="text-[11px] text-slate-400">
                      Controls the <strong>number of photons per second</strong> striking Cathode C.
                    </p>
                  </div>

                  {/* Control 4: Commutator Polarity Toggle & Collector Voltage */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200">
                        4. Commutator &amp; Collector Voltage
                      </span>
                      <span
                        className={`font-mono text-xs font-bold ${
                          voltage >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {voltage >= 0 ? `+${voltage.toFixed(2)} V` : `${voltage.toFixed(2)} V`}
                      </span>
                    </div>

                    {/* Commutator Reversing Key Toggle Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setVoltage((v) => (v < 0 ? Math.abs(v) : v || 1.5))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition ${
                          voltage >= 0
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Accelerating (+V)
                      </button>
                      <button
                        type="button"
                        onClick={() => setVoltage((v) => (v >= 0 ? -(v || 1.0) : v))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition ${
                          voltage < 0
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        Retarding (−V)
                      </button>
                    </div>

                    <input
                      type="range"
                      min={-4.0}
                      max={4.0}
                      step={0.05}
                      value={voltage}
                      onChange={(e) => setVoltage(Number(e.target.value))}
                      className="w-full accent-sky-400 cursor-pointer"
                    />

                    {/* Snap to Stopping Potential (-Vs) Button */}
                    <button
                      type="button"
                      disabled={!physics.isEmitting || physics.stoppingPotentialV > 4.0}
                      onClick={() =>
                        setVoltage(Number((-physics.stoppingPotentialV).toFixed(2)))
                      }
                      className="w-full py-2 px-3 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed border border-rose-500/40 text-rose-200 font-mono text-xs font-semibold transition"
                    >
                      Snap to Stopping Potential (−Vs = −{physics.stoppingPotentialV.toFixed(2)} V)
                    </button>
                  </div>
                </div>

                {/* Live Ammeter Summary Card */}
                <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-3.5 flex items-center justify-between font-mono">
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">
                      Microammeter Reading (I)
                    </div>
                    <div className="text-lg font-bold text-emerald-300">
                      {physics.currentMicroAmp.toFixed(2)} µA
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <div>
                      {physics.currentMicroAmp > 0.01
                        ? 'Electrons reaching Collector A'
                        : 'No electrons reaching Collector A'}
                    </div>
                    <div className="text-slate-500">
                      {voltage >= 0 ? 'Forward Accelerating Bias' : 'Reverse Retarding Bias'}
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}

        {activeTab === 'theory' && (
          <ClassicalVsQuantumView physics={physics} metal={metal} intensity={intensity} />
        )}

        {activeTab === 'notes' && <TextbookNotesAndQuiz />}
      </main>
    </div>
  );
}