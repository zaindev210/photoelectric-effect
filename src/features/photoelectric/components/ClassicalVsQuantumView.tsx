import React from 'react';
export function ClassicalVsQuantumView({ physics, metal, intensity }) {
  const rows = [
    {
      topic: '1. Threshold Frequency (f₀)',
      classical:
        'Predicts ANY frequency of light should eject electrons if shone brightly or long enough, because wave energy depends only on wave amplitude (intensity).',
      quantum:
        'A single photon must carry at least E = hf ≥ φ₀ to free one electron. Below f₀, zero emission occurs regardless of brightness.',
      liveObservation:
        intensity === 0
          ? 'Light is currently OFF (0%). Turn intensity up to test threshold behavior.'
          : physics.isEmitting
          ? `PASS: Current light (${physics.freq14.toFixed(2)}×10¹⁴ Hz) exceeds ${metal.symbol} threshold f₀ (${physics.thresholdFreq14.toFixed(2)}×10¹⁴ Hz), so photoelectrons eject.`
          : `CLASSICAL FAILS: Even at ${intensity}% intensity, ${physics.photonEnergyEv.toFixed(2)} eV < φ₀ (${physics.phi0Ev.toFixed(2)} eV), so 0.00 µA current flows.`,
    },
    {
      topic: '2. Effect of Light Intensity',
      classical:
        'Predicts brighter light delivers stronger oscillating electric fields, ejecting faster electrons with higher kinetic energy.',
      quantum:
        'Higher intensity means MORE photons per second, ejecting more electrons per second (higher current I), while each electron still gets only one photon’s energy hf.',
      liveObservation: `At ${intensity}% intensity, saturation current scales proportionally (${physics.currentMicroAmp.toFixed(2)} µA), while KE_max stays fixed at ${physics.keMaxEv.toFixed(2)} eV.`,
    },
    {
      topic: '3. Maximum Kinetic Energy (KE_max)',
      classical:
        'Predicts KE_max should depend on light brightness and have no linear relationship with light frequency.',
      quantum:
        'Obeys KE_max = hf − φ₀ = eVs: increases linearly with frequency f, independent of light intensity.',
      liveObservation: `Live Equation: ${physics.photonEnergyEv.toFixed(2)} eV − ${physics.phi0Ev.toFixed(2)} eV = ${physics.keMaxEv.toFixed(2)} eV (Stopping Potential Vs = ${physics.stoppingPotentialV.toFixed(2)} V).`,
    },
    {
      topic: '4. Emission Time Lag',
      classical:
        'Predicts dim light spreads energy thinly across millions of atoms, requiring seconds or minutes for an electron to accumulate enough energy to escape.',
      quantum:
        'One-to-one photon-electron collision transfers energy hf instantaneously (< 10⁻⁹ s), even under very dim light.',
      liveObservation: physics.isEmitting
        ? `Instantaneous emission (< 1 ns) active right now at ${intensity}% intensity!`
        : 'Raise photon energy above φ₀ to observe instantaneous (< 1 ns) electron ejection.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400">
              PECTAA Ch. 18 • Conceptual Comparison
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Why Classical Wave Theory Failed &amp; How Einstein&apos;s Photon Theory Explained It
            </h2>
          </div>
          <div className="text-xs font-mono bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
            Live Lab State: <strong className="text-cyan-300">{metal.symbol}</strong> |{' '}
            <strong className="text-amber-300">{physics.photonEnergyEv.toFixed(2)} eV</strong> |{' '}
            <strong className="text-emerald-300">{intensity}% Intensity</strong>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {rows.map((r) => (
            <div
              key={r.topic}
              className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-3"
            >
              <div className="lg:col-span-3 flex flex-col justify-center">
                <h3 className="text-sm font-bold text-slate-100">{r.topic}</h3>
                <span className="text-[11px] font-mono text-slate-400 mt-1">Topic 18.2 Board Concept</span>
              </div>

              <div className="lg:col-span-3 bg-rose-950/20 border border-rose-500/25 rounded-lg p-3">
                <div className="text-[10px] font-mono font-bold uppercase text-rose-300 mb-1">
                  Classical Wave Theory (Fails)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{r.classical}</p>
              </div>

              <div className="lg:col-span-3 bg-emerald-950/20 border border-emerald-500/25 rounded-lg p-3">
                <div className="text-[10px] font-mono font-bold uppercase text-emerald-300 mb-1">
                  Einstein&apos;s Photon Theory (Verified)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{r.quantum}</p>
              </div>

              <div className="lg:col-span-3 bg-indigo-950/25 border border-indigo-500/30 rounded-lg p-3">
                <div className="text-[10px] font-mono font-bold uppercase text-indigo-300 mb-1">
                  What Your Lab Shows Right Now
                </div>
                <p className="text-xs text-indigo-100 leading-relaxed">{r.liveObservation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

