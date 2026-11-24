import React, { useMemo, useState } from 'react';
import { TEXTBOOK_MCQS } from '../data/constants';
import { IconCheck } from '../../../shared/components/icons/Icons';
export function TextbookNotesAndQuiz() {
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const score = useMemo(() => {
    let correct = 0;
    TEXTBOOK_MCQS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct++;
    });
    return correct;
  }, [selectedAnswers]);

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left 6 Columns: Structured PECTAA Topic 18.2 Revision Notes */}
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3 shadow-xl">
          <div className="border-b border-slate-800 pb-2.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
              PECTAA Inter Part-2 • Chapter 18 (Topic 18.2)
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Structured Textbook Study Notes
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
              <h3 className="font-bold text-cyan-300 mb-1">1. Definition of Photoelectric Effect</h3>
              <p>
                The emission of electrons from a clean metal surface when electromagnetic radiation of a suitable minimum frequency shines on it is called the <strong>photoelectric effect</strong>. The emitted electrons are called <strong>photoelectrons</strong>, and the resulting current is the <strong>photoelectric current</strong>.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
              <h3 className="font-bold text-amber-300 mb-1">2. Threshold Frequency (f₀) &amp; Work Function (φ₀)</h3>
              <p>
                <strong>Threshold Frequency (f₀):</strong> The minimum frequency of incident light required to just eject electrons from a given metal surface without imparting any kinetic energy.
              </p>
              <p className="mt-1">
                <strong>Work Function (φ₀):</strong> The minimum energy needed by an electron to escape the attractive forces of a metal surface: <span className="font-mono text-amber-200">φ₀ = hf₀ = hc / λ₀</span>.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
              <h3 className="font-bold text-rose-300 mb-1">3. Stopping Potential (Vs)</h3>
              <p>
                When the collector plate is made negative with respect to the emitter using a <strong>commutator</strong>, photoelectrons are repelled. The minimum negative potential of the collector at which photoelectric current drops to zero is called the <strong>stopping potential (Vs)</strong>:
              </p>
              <div className="font-mono text-emerald-300 mt-1.5 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                KE_max = ½ m v_max² = e Vs
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
              <h3 className="font-bold text-emerald-300 mb-1">4. Einstein&apos;s Photoelectric Equation (1905)</h3>
              <p>
                When a photon of energy <span className="font-mono">E = hf</span> strikes an electron, part of its energy overcomes the work function <span className="font-mono">φ₀</span> and the rest becomes maximum kinetic energy:
              </p>
              <div className="font-mono text-cyan-300 mt-1.5 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                hf = φ₀ + KE_max &nbsp;⇒&nbsp; KE_max = hf − φ₀ = h(f − f₀)
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-slate-400 grid grid-cols-2 gap-1.5">
              <span>h = 6.626 × 10⁻³⁴ J·s</span>
              <span>c = 2.998 × 10⁸ m/s</span>
              <span>e = 1.602 × 10⁻¹⁹ C</span>
              <span>1 eV = 1.602 × 10⁻¹⁹ J</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right 6 Columns: Interactive 5-Question Board-Style Self-Test */}
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                Board Exam Practice • Instant Feedback
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Topic 18.2 Interactive Self-Test (5 MCQs)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 font-mono text-xs text-emerald-300">
                Score: {score} / {TEXTBOOK_MCQS.length}
              </span>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedAnswers({})}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {TEXTBOOK_MCQS.map((q, idx) => {
              const userPick = selectedAnswers[q.id];
              const isAnswered = userPick !== undefined;
              const isCorrect = userPick === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
                >
                  <p className="text-xs sm:text-[13px] font-semibold text-slate-100 leading-snug">
                    Q{idx + 1}. {q.question}
                  </p>

                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      let btnClass =
                        'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300';
                      if (isAnswered) {
                        if (optIdx === q.correctIndex) {
                          btnClass =
                            'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 font-semibold';
                        } else if (optIdx === userPick) {
                          btnClass =
                            'bg-rose-500/20 border-rose-500/60 text-rose-200';
                        } else {
                          btnClass = 'bg-slate-900/50 border-slate-800/60 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition flex items-center justify-between gap-2 ${btnClass}`}
                        >
                          <span>
                            <strong className="font-mono mr-1.5">
                              {String.fromCharCode(65 + optIdx)}.
                            </strong>
                            {opt}
                          </span>
                          {isAnswered && optIdx === q.correctIndex && (
                            <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`text-[11px] leading-relaxed p-2.5 rounded-lg border ${
                        isCorrect
                          ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                          : 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                      }`}
                    >
                      <strong>{isCorrect ? 'Correct! ' : 'Explanation: '}</strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

