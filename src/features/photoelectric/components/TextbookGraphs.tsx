import React, { useMemo } from 'react';
import { CONSTANTS } from '../data/constants';
import { computePhotocurrent } from '../utils/physics';
export function TextbookGraphs({
  physics,
  intensity,
  voltage,
  wavelengthNm,
  compare2x,
  setCompare2x,
  compareFreq,
  setCompareFreq,
}) {
  // Graph A: Photoelectric Current (I) vs. Collector Voltage (V)
  const ivData = useMemo(() => {
    const W = 380;
    const H = 225;
    const padL = 46;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vMin = -4.5;
    const vMax = 4.5;
    const iMax = 34; // Accommodates 2x intensity curve (up to 32 uA)

    const toX = (v) => padL + ((v - vMin) / (vMax - vMin)) * plotW;
    const toY = (curr) => padT + plotH - (Math.max(0, Math.min(iMax, curr)) / iMax) * plotH;

    const buildCurve = (isEmit, vs, inten) => {
      const pts = [];
      for (let s = 0; s <= 90; s++) {
        const v = vMin + (s / 90) * (vMax - vMin);
        const curr = computePhotocurrent(v, isEmit, vs, inten);
        pts.push(`${toX(v).toFixed(1)},${toY(curr).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const mainPath = buildCurve(physics.isEmitting, physics.stoppingPotentialV, intensity);

    // Comparison Curve 1: 2x Intensity (same wavelength -> same -Vs, double saturation current)
    const doubleInten = Math.min(200, Math.max(20, intensity * 2));
    const path2x = buildCurve(physics.isEmitting, physics.stoppingPotentialV, doubleInten);

    // Comparison Curve 2: Higher Frequency f2 (shorter wavelength by 70 nm -> higher Vs2, same saturation current)
    const higherFreqNm = Math.max(200, wavelengthNm - 70);
    const eHigherEv = (CONSTANTS.h * (CONSTANTS.c / (higherFreqNm * 1e-9))) / CONSTANTS.e;
    const emit2 = eHigherEv > physics.phi0Ev && intensity > 0;
    const vs2 = Math.max(0, eHigherEv - physics.phi0Ev);
    const pathFreq2 = buildCurve(emit2, vs2, intensity);

    const curX = toX(voltage);
    const curY = toY(physics.currentMicroAmp);
    const stopX = toX(-Math.min(4.5, physics.stoppingPotentialV));
    const stop2X = toX(-Math.min(4.5, vs2));
    const satY = toY(computePhotocurrent(4.0, physics.isEmitting, physics.stoppingPotentialV, intensity));

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      toX,
      toY,
      mainPath,
      path2x,
      pathFreq2,
      curX,
      curY,
      stopX,
      stop2X,
      satY,
      vs2,
      emit2,
    };
  }, [physics, intensity, voltage, wavelengthNm]);

  // Graph B: Maximum Kinetic Energy (KE_max) vs. Frequency (f)
  const keData = useMemo(() => {
    const W = 380;
    const H = 225;
    const padL = 46;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const fMax14 = 16; // 0 to 16 x 10^14 Hz (covers 200 nm = 15.0 x 10^14 Hz)
    const keMin = -5.0; // Shows negative y-intercept -φ₀ cleanly!
    const keMax = 5.0;

    const toX = (f14) => padL + (Math.max(0, Math.min(fMax14, f14)) / fMax14) * plotW;
    const toY = (ke) =>
      padT + plotH - ((Math.max(keMin, Math.min(keMax, ke)) - keMin) / (keMax - keMin)) * plotH;

    const zeroY = toY(0);
    const f0 = physics.thresholdFreq14;
    const phi0 = physics.phi0Ev;

    // Extrapolated dashed line from f = 0 (y = -φ₀) to f = f₀ (y = 0)
    const x0 = toX(0);
    const yIntercept = toY(-phi0);
    const xThresh = toX(f0);

    // Physical solid line from f = f₀ (y = 0) to fMax14
    const keAtFMax = (fMax14 * 1e14 * CONSTANTS.h) / CONSTANTS.e - phi0;
    let xEnd = toX(fMax14);
    let yEnd = toY(keAtFMax);
    if (keAtFMax > keMax) {
      const fAtMax = ((keMax + phi0) * CONSTANTS.e) / (CONSTANTS.h * 1e14);
      xEnd = toX(fAtMax);
      yEnd = toY(keMax);
    }

    const curX = toX(physics.freq14);
    const curY = toY(physics.keMaxEv);

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      toX,
      toY,
      zeroY,
      x0,
      yIntercept,
      xThresh,
      xEnd,
      yEnd,
      curX,
      curY,
      f0,
      phi0,
    };
  }, [physics]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* GRAPH A: Photoelectric Current (I) vs Collector Voltage (V) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-lg">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100">
                Graph A: Photocurrent (I) vs. Voltage (V)
              </h3>
              <p className="text-[11px] text-slate-400">
                Proves saturation current &amp; stopping potential (−Vs)
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
              −Vs = −{physics.stoppingPotentialV.toFixed(2)} V
            </span>
          </div>

          <svg
            viewBox={`0 0 ${ivData.W} ${ivData.H}`}
            className="w-full h-auto bg-slate-950 rounded-lg border border-slate-800"
          >
            {/* Horizontal Current Gridlines */}
            {[0, 8, 16, 24, 32].map((curr) => {
              const y = ivData.toY(curr);
              return (
                <g key={curr}>
                  <line
                    x1={ivData.padL}
                    y1={y}
                    x2={ivData.padL + ivData.plotW}
                    y2={y}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={ivData.padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {curr}
                  </text>
                </g>
              );
            })}

            {/* Vertical Voltage Gridlines */}
            {[-4, -2, 0, 2, 4].map((v) => {
              const x = ivData.toX(v);
              return (
                <g key={v}>
                  <line
                    x1={x}
                    y1={ivData.padT}
                    x2={x}
                    y2={ivData.padT + ivData.plotH}
                    stroke={v === 0 ? '#64748b' : '#1e293b'}
                    strokeWidth={v === 0 ? '1.5' : '1'}
                  />
                  <text
                    x={x}
                    y={ivData.padT + ivData.plotH + 13}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {v > 0 ? `+${v}` : v}
                  </text>
                </g>
              );
            })}

            {/* Outer Axes */}
            <line
              x1={ivData.padL}
              y1={ivData.padT}
              x2={ivData.padL}
              y2={ivData.padT + ivData.plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line
              x1={ivData.padL}
              y1={ivData.padT + ivData.plotH}
              x2={ivData.padL + ivData.plotW}
              y2={ivData.padT + ivData.plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* Axis Titles */}
            <text
              x={13}
              y={ivData.padT + ivData.plotH / 2}
              transform={`rotate(-90, 13, ${ivData.padT + ivData.plotH / 2})`}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              Current I (µA)
            </text>
            <text
              x={ivData.padL + ivData.plotW / 2}
              y={ivData.H - 5}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              Collector Voltage V (Volts)
            </text>

            {/* Optional Comparison Curve 1: 2x Intensity */}
            {compare2x && (
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="5 3"
                points={ivData.path2x}
              />
            )}

            {/* Optional Comparison Curve 2: Higher Frequency f2 */}
            {compareFreq && (
              <g>
                <polyline
                  fill="none"
                  stroke="#a78bfa"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  points={ivData.pathFreq2}
                />
                {ivData.emit2 && ivData.vs2 <= 4.5 && (
                  <text
                    x={ivData.stop2X}
                    y={ivData.padT + 22}
                    textAnchor="middle"
                    fill="#a78bfa"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    −Vs₂
                  </text>
                )}
              </g>
            )}

            {/* Active I-V Curve */}
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.6" points={ivData.mainPath} />

            {/* Saturation Current Marker */}
            {physics.isEmitting && intensity > 0 && (
              <text
                x={ivData.padL + ivData.plotW - 4}
                y={ivData.satY - 5}
                textAnchor="end"
                fill="#38bdf8"
                fontSize="8.5"
                fontFamily="monospace"
              >
                Saturation I
              </text>
            )}

            {/* Stopping Potential Marker (-Vs) */}
            {physics.isEmitting && physics.stoppingPotentialV <= 4.5 && (
              <g>
                <line
                  x1={ivData.stopX}
                  y1={ivData.padT}
                  x2={ivData.stopX}
                  y2={ivData.padT + ivData.plotH}
                  stroke="#fb7185"
                  strokeDasharray="3 3"
                  strokeWidth="1.2"
                />
                <circle cx={ivData.stopX} cy={ivData.padT + ivData.plotH} r="3.8" fill="#fb7185" />
                <text
                  x={ivData.stopX}
                  y={ivData.padT + 11}
                  textAnchor="middle"
                  fill="#fb7185"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  −Vs
                </text>
              </g>
            )}

            {/* Live Operating Point */}
            <circle cx={ivData.curX} cy={ivData.curY} r="7.5" fill="rgba(56, 189, 248, 0.25)" />
            <circle
              cx={ivData.curX}
              cy={ivData.curY}
              r="4.2"
              fill="#38bdf8"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Textbook Graph Comparison Checkboxes */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2 border-t border-slate-800 text-[11px]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-amber-300 select-none">
            <input
              type="checkbox"
              checked={compare2x}
              onChange={(e) => setCompare2x(e.target.checked)}
              className="rounded accent-amber-400"
            />
            <span>Compare 2× Intensity (I₂)</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-violet-300 select-none">
            <input
              type="checkbox"
              checked={compareFreq}
              onChange={(e) => setCompareFreq(e.target.checked)}
              className="rounded accent-violet-400"
            />
            <span>Compare Higher Frequency (f₂)</span>
          </label>
        </div>
      </div>

      {/* GRAPH B: Maximum Kinetic Energy (KE_max) vs Frequency (f) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-lg">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100">
                Graph B: KE_max vs. Frequency (f)
              </h3>
              <p className="text-[11px] text-slate-400">
                Einstein&apos;s linear relation: KE_max = hf − φ₀
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Slope = h
            </span>
          </div>

          <svg
            viewBox={`0 0 ${keData.W} ${keData.H}`}
            className="w-full h-auto bg-slate-950 rounded-lg border border-slate-800"
          >
            {/* Horizontal Energy Gridlines (-5 eV to +5 eV) */}
            {[-4, -2, 0, 2, 4].map((ke) => {
              const y = keData.toY(ke);
              return (
                <g key={ke}>
                  <line
                    x1={keData.padL}
                    y1={y}
                    x2={keData.padL + keData.plotW}
                    y2={y}
                    stroke={ke === 0 ? '#64748b' : '#1e293b'}
                    strokeWidth={ke === 0 ? '1.5' : '1'}
                  />
                  <text
                    x={keData.padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {ke > 0 ? `+${ke}` : ke}
                  </text>
                </g>
              );
            })}

            {/* Vertical Frequency Gridlines (0 to 16 x 10^14 Hz) */}
            {[0, 4, 8, 12, 16].map((f) => {
              const x = keData.toX(f);
              return (
                <g key={f}>
                  <line
                    x1={x}
                    y1={keData.padT}
                    x2={x}
                    y2={keData.padT + keData.plotH}
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={keData.padT + keData.plotH + 13}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {f}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={keData.padL}
              y1={keData.padT}
              x2={keData.padL}
              y2={keData.padT + keData.plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line
              x1={keData.padL}
              y1={keData.padT + keData.plotH}
              x2={keData.padL + keData.plotW}
              y2={keData.padT + keData.plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* Axis Titles */}
            <text
              x={13}
              y={keData.padT + keData.plotH / 2}
              transform={`rotate(-90, 13, ${keData.padT + keData.plotH / 2})`}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              KE_max (eV)
            </text>
            <text
              x={keData.padL + keData.plotW / 2}
              y={keData.H - 5}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              Frequency f (×10¹⁴ Hz)
            </text>

            {/* Extrapolated Dashed Line down to -φ₀ on Y-axis */}
            {keData.phi0 <= 5.0 && keData.f0 <= 16 && (
              <g>
                <line
                  x1={keData.x0}
                  y1={keData.yIntercept}
                  x2={keData.xThresh}
                  y2={keData.zeroY}
                  stroke="#94a3b8"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                <circle cx={keData.x0} cy={keData.yIntercept} r="3.5" fill="#f59e0b" />
                <text
                  x={keData.x0 + 6}
                  y={keData.yIntercept + 3}
                  fill="#f59e0b"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  −φ₀ = −{keData.phi0.toFixed(2)} eV
                </text>
              </g>
            )}

            {/* Physical Line KE_max = hf - φ₀ for f >= f₀ */}
            {keData.f0 < 16 && (
              <line
                x1={keData.xThresh}
                y1={keData.zeroY}
                x2={keData.xEnd}
                y2={keData.yEnd}
                stroke="#10b981"
                strokeWidth="2.6"
              />
            )}

            {/* Threshold Frequency f₀ Intercept Marker */}
            {keData.f0 <= 16 && (
              <g>
                <circle cx={keData.xThresh} cy={keData.zeroY} r="4.2" fill="#fbbf24" />
                <text
                  x={keData.xThresh}
                  y={keData.zeroY - 8}
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  f₀={keData.f0.toFixed(1)}
                </text>
              </g>
            )}

            {/* Live Frequency State Marker */}
            <circle cx={keData.curX} cy={keData.curY} r="7.5" fill={physics.optical.rgba(0.3)} />
            <circle
              cx={keData.curX}
              cy={keData.curY}
              r="4.2"
              fill={physics.optical.rgb}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400">
          <span>x-intercept = f₀ ({physics.thresholdFreq14.toFixed(2)}×10¹⁴ Hz)</span>
          <span>y-intercept = −φ₀ (−{physics.phi0Ev.toFixed(2)} eV)</span>
        </div>
      </div>
    </div>
  );
}

