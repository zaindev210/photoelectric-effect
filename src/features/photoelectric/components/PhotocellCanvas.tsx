import React, { useEffect, useRef } from 'react';
import { wavelengthToOptical } from '../utils/physics';
export function PhotocellCanvas({ physics, metal, intensity, voltage, wavelengthNm, onTogglePolarity }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ physics, metal, intensity, voltage, wavelengthNm });

  useEffect(() => {
    stateRef.current = { physics, metal, intensity, voltage, wavelengthNm };
  }, [physics, metal, intensity, voltage, wavelengthNm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId;
    let lastTime = performance.now();
    let photonSpawnTimer = 0;
    const photons = [];
    const electrons = [];
    const trappedSparks = [];

    const LOGICAL_W = 800;
    const LOGICAL_H = 430;

    // Photocell tube coordinates
    const cathodeX = 185;
    const anodeX = 615;
    const plateTop = 102;
    const plateBottom = 258;
    const plateGap = anodeX - cathodeX; // 430 logical px

    // Commutator hit-box on canvas so clicking it also flips polarity
    const commBox = { x: 325, y: 292, w: 150, h: 66 };

    const handleCanvasClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
      const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
      if (
        lx >= commBox.x &&
        lx <= commBox.x + commBox.w &&
        ly >= commBox.y &&
        ly <= commBox.y + commBox.h
      ) {
        onTogglePolarity();
      }
    };

    const handleCanvasMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
      const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
      const overComm =
        lx >= commBox.x &&
        lx <= commBox.x + commBox.w &&
        ly >= commBox.y &&
        ly <= commBox.y + commBox.h;
      canvas.style.cursor = overComm ? 'pointer' : 'default';
    };

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', handleCanvasMove);

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(200, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener('resize', resize);

    const renderLoop = (now) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const {
        physics: ph,
        metal: mt,
        intensity: inten,
        voltage: volt,
        wavelengthNm: nm,
      } = stateRef.current;

      // 1. Spawn incoming photon wave-packets proportional to intensity
      if (inten > 0) {
        const spawnRate = 3 + (inten / 100) * 25;
        photonSpawnTimer += dt * spawnRate;
        while (photonSpawnTimer >= 1) {
          photonSpawnTimer -= 1;
          const targetY = plateTop + 18 + Math.random() * (plateBottom - plateTop - 36);
          const startX = 62 + (Math.random() - 0.5) * 14;
          const startY = 38 + (Math.random() - 0.5) * 14;
          const dx = cathodeX - startX;
          const dy = targetY - startY;
          const dist = Math.hypot(dx, dy);
          const speed = 350;

          photons.push({
            x: startX,
            y: startY,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            angle: Math.atan2(dy, dx),
            phase: Math.random() * Math.PI * 2,
            targetY,
          });
        }
      }

      // 2. Update Photons & Handle Cathode C Collision
      for (let i = photons.length - 1; i >= 0; i--) {
        const p = photons[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * 25;

        if (p.x >= cathodeX - 5) {
          const hitY = Math.max(plateTop + 12, Math.min(plateBottom - 12, p.targetY));
          if (ph.isEmitting && electrons.length < 150) {
            // Sample electron kinetic energy up to KE_max
            const frac = 0.08 + 0.92 * Math.pow(Math.random(), 0.65);
            const keEv = Math.max(0.02, ph.keMaxEv * frac);

            // Exact kinematic scaling: v0^2 = 2 * K_KIN * keEv, a = (K_KIN * volt) / plateGap
            // Ensures electrons turn back right before Anode A when V <= -Vs!
            const K_KIN = 17500;
            const v0 = Math.sqrt(2 * K_KIN * keEv);
            const spread = (Math.random() - 0.5) * 0.22;

            electrons.push({
              x: cathodeX + 8,
              y: hitY,
              vx: v0 * Math.cos(spread),
              vy: v0 * Math.sin(spread) * 0.35,
              keEv,
            });
          } else if (!ph.isEmitting && trappedSparks.length < 18) {
            // Subtle trapped flash showing photon absorbed without escaping
            trappedSparks.push({
              x: cathodeX - 2,
              y: hitY,
              life: 0.45,
            });
          }
          photons.splice(i, 1);
        }
      }

      // Update trapped indicators
      for (let i = trappedSparks.length - 1; i >= 0; i--) {
        trappedSparks[i].life -= dt;
        if (trappedSparks[i].life <= 0) trappedSparks.splice(i, 1);
      }

      // 3. Integrate Photoelectron Kinematics inside Evacuated Tube
      const K_KIN = 17500;
      const ax = (K_KIN * volt) / plateGap;

      for (let i = electrons.length - 1; i >= 0; i--) {
        const el = electrons[i];
        el.vx += ax * dt;
        el.x += el.vx * dt;
        el.y += el.vy * dt;

        // Soft vertical containment inside tube
        if (el.y < plateTop + 8) {
          el.y = plateTop + 8;
          el.vy = Math.abs(el.vy) * 0.4;
        } else if (el.y > plateBottom - 8) {
          el.y = plateBottom - 8;
          el.vy = -Math.abs(el.vy) * 0.4;
        }

        // Reaches Collector Anode A
        if (el.x >= anodeX - 5) {
          electrons.splice(i, 1);
          continue;
        }

        // Repelled back into Emitter Cathode C under Retarding Potential
        if (el.x <= cathodeX + 4 && el.vx < 0) {
          electrons.splice(i, 1);
        }
      }

      // 4. Draw Apparatus Scene
      const W = canvas.width;
      const H = canvas.height;
      ctx.save();
      ctx.scale(W / LOGICAL_W, H / LOGICAL_H);

      // Clean dark lab backdrop
      ctx.fillStyle = '#070b12';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Light cone through Quartz Window onto Cathode C
      if (inten > 0) {
        const beamGrad = ctx.createLinearGradient(58, 36, cathodeX, 180);
        const alpha = 0.06 + (inten / 100) * 0.25;
        beamGrad.addColorStop(0, ph.optical.rgba(alpha * 1.4));
        beamGrad.addColorStop(1, ph.optical.rgba(alpha * 0.3));
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(48, 48);
        ctx.lineTo(72, 26);
        ctx.lineTo(cathodeX, plateTop + 6);
        ctx.lineTo(cathodeX, plateBottom - 6);
        ctx.closePath();
        ctx.fill();
      }

      // Monochromatic Light Source Housing
      ctx.save();
      ctx.translate(58, 38);
      ctx.rotate(0.68);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -14, 48, 28, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = inten > 0 ? ph.optical.rgb : '#334155';
      ctx.fillRect(20, -10, 6, 20);
      ctx.restore();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('LIGHT SOURCE', 14, 76);
      ctx.fillStyle = ph.optical.rgb;
      ctx.font = '10.5px monospace';
      ctx.fillText(`λ = ${nm} nm`, 14, 90);

      // Evacuated Quartz Glass Tube Envelope
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
      ctx.beginPath();
      ctx.roundRect(140, 82, 520, 196, 95);
      ctx.fill();
      ctx.stroke();

      // Quartz Window Bulge on Upper-Left of Tube
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(155, 118, 26, Math.PI * 0.85, Math.PI * 1.55);
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '9.5px monospace';
      ctx.fillText('Quartz Window', 72, 128);

      // Glass inner specular reflection
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(150, 91, 500, 178, 86);
      ctx.stroke();

      // Tube title label
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EVACUATED QUARTZ GLASS TUBE (VACUUM)', 400, 74);
      ctx.restore();

      // Electric Field Direction Indicators inside Tube
      if (Math.abs(volt) > 0.04) {
        const isAccel = volt > 0;
        const dir = isAccel ? 1 : -1;
        ctx.strokeStyle = isAccel ? 'rgba(52, 211, 153, 0.18)' : 'rgba(251, 113, 133, 0.22)';
        ctx.fillStyle = isAccel ? 'rgba(52, 211, 153, 0.35)' : 'rgba(251, 113, 133, 0.38)';
        ctx.lineWidth = 1.2;

        for (let fy = 132; fy <= 228; fy += 48) {
          ctx.beginPath();
          ctx.moveTo(250, fy);
          ctx.lineTo(550, fy);
          ctx.stroke();

          const tipX = isAccel ? 550 : 250;
          ctx.beginPath();
          ctx.moveTo(tipX, fy);
          ctx.lineTo(tipX - dir * 8, fy - 4);
          ctx.lineTo(tipX - dir * 8, fy + 4);
          ctx.closePath();
          ctx.fill();
        }

        ctx.font = '600 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          isAccel
            ? `Accelerating Collector (+${volt.toFixed(2)} V) → Attracts e⁻`
            : `Retarding Collector (${volt.toFixed(2)} V) → Repels e⁻`,
          400,
          102
        );
        ctx.textAlign = 'left';
      }

      // Emitter / Cathode Plate (C)
      ctx.fillStyle = mt.color;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cathodeX - 9, plateTop, 13, plateBottom - plateTop, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Emitter C (${mt.symbol})`, cathodeX - 2, plateBottom + 16);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText(`φ₀ = ${mt.phi0.toFixed(2)} eV`, cathodeX - 2, plateBottom + 29);

      // Collector / Anode Plate (A)
      const isAccel = volt >= 0;
      ctx.fillStyle = isAccel ? '#34d399' : '#fb7185';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(anodeX - 4, plateTop + 6, 11, plateBottom - plateTop - 12, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`Collector A (${isAccel ? '+' : '−'})`, anodeX + 2, plateBottom + 16);
      ctx.textAlign = 'left';

      // ======================================================================
      // EXTERNAL TEXTBOOK CIRCUIT: WIRES, VOLTMETER, COMMUTATOR & BATTERY
      // ======================================================================
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.5;

      // Left wire from Cathode C down to Commutator Left Terminal (345, 322)
      ctx.beginPath();
      ctx.moveTo(cathodeX - 9, 180);
      ctx.lineTo(95, 180);
      ctx.lineTo(95, 322);
      ctx.lineTo(345, 322);
      ctx.stroke();

      // Right wire from Collector A down through Microammeter to Commutator Right Terminal (455, 322)
      ctx.beginPath();
      ctx.moveTo(anodeX + 7, 180);
      ctx.lineTo(705, 180);
      ctx.lineTo(705, 322);
      ctx.lineTo(455, 322);
      ctx.stroke();

      // Parallel Voltmeter (V) connected across C and A upper-side branch
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(95, 265);
      ctx.lineTo(235, 265);
      ctx.moveTo(285, 265);
      ctx.lineTo(705, 265);
      ctx.stroke();

      // Voltmeter Gauge Pill
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = isAccel ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(222, 248, 76, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VOLTMETER', 260, 260);
      ctx.fillStyle = isAccel ? '#38bdf8' : '#fb7185';
      ctx.font = 'bold 11.5px monospace';
      ctx.fillText(`${volt >= 0 ? '+' : ''}${volt.toFixed(2)} V`, 260, 275);

      // Microammeter (µA) Gauge on Right Wire
      const hasCurrent = ph.currentMicroAmp > 0.01;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = hasCurrent ? '#10b981' : '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(653, 212, 104, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '8.5px monospace';
      ctx.fillText('MICROAMMETER', 705, 225);
      ctx.fillStyle = hasCurrent ? '#34d399' : '#64748b';
      ctx.font = 'bold 12.5px monospace';
      ctx.fillText(`${ph.currentMicroAmp.toFixed(2)} µA`, 705, 243);

      // Interactive Commutator (Reversing Key) Box at (325, 292, 150, 66)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = isAccel ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 113, 133, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(commBox.x, commBox.y, commBox.w, commBox.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('COMMUTATOR (CLICK TO FLIP)', 400, 305);

      // 4 Commutator contact studs: Left(345,322), Right(455,322), BottomLeft(355,345), BottomRight(445,345)
      const studs = [
        [345, 322],
        [455, 322],
        [355, 345],
        [445, 345],
      ];
      studs.forEach(([sx, sy]) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw switch blades inside commutator based on polarity
      ctx.strokeStyle = isAccel ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (isAccel) {
        // Straight connection: Left -> Battery (-), Right -> Battery (+)
        ctx.moveTo(345, 322);
        ctx.lineTo(355, 345);
        ctx.moveTo(455, 322);
        ctx.lineTo(445, 345);
      } else {
        // Crossed reversing connection: Left -> Battery (+), Right -> Battery (-)
        ctx.moveTo(345, 322);
        ctx.lineTo(445, 345);
        ctx.moveTo(455, 322);
        ctx.lineTo(355, 345);
      }
      ctx.stroke();

      // Variable DC Battery Symbol below Commutator (y = 392)
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(355, 345);
      ctx.lineTo(355, 392);
      ctx.lineTo(386, 392);
      ctx.moveTo(445, 345);
      ctx.lineTo(445, 392);
      ctx.lineTo(414, 392);
      ctx.stroke();

      // Battery plates (Left short thick -, Right long thin +)
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(386, 383);
      ctx.lineTo(386, 401);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(414, 377);
      ctx.lineTo(414, 407);
      ctx.stroke();

      ctx.fillStyle = '#fb7185';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('−', 376, 386);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('+', 424, 386);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9.5px monospace';
      ctx.fillText('VARIABLE DC BATTERY', 400, 419);
      ctx.textAlign = 'left';

      // ======================================================================
      // DRAW PHOTONS, ELECTRONS & TRAPPED ENERGY INDICATORS
      // ======================================================================
      const visualWaveLen = Math.max(8, Math.min(20, nm / 30));
      for (let i = 0; i < photons.length; i++) {
        const p = photons[i];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.strokeStyle = ph.optical.rgb;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let s = -16; s <= 16; s += 2) {
          const env = Math.cos((s / 16) * (Math.PI / 2));
          const sy = Math.sin((s / visualWaveLen) * Math.PI * 2 - p.phase) * 4.5 * env;
          if (s === -16) ctx.moveTo(s, sy);
          else ctx.lineTo(s, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Trapped photon absorption indicator when hf < φ₀
      for (let i = 0; i < trappedSparks.length; i++) {
        const sp = trappedSparks[i];
        const alpha = Math.max(0, sp.life / 0.45);
        ctx.fillStyle = `rgba(251, 113, 133, ${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 6 * (1.2 - alpha), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!ph.isEmitting && inten > 0) {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.9)';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('hf < φ₀ (Trapped)', cathodeX + 12, 184);
      }

      // Photoelectrons
      for (let i = 0; i < electrons.length; i++) {
        const el = electrons[i];
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(el.x, el.y);
        ctx.lineTo(el.x - el.vx * 0.032, el.y - el.vy * 0.032);
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(el.x, el.y, 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(el.x - 1, el.y - 1, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Top Tube Status Pill
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.strokeStyle = ph.isEmitting ? 'rgba(16, 185, 129, 0.5)' : 'rgba(244, 63, 94, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(165, 14, 470, 28, 14);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      if (inten === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('LIGHT OFF (0% Intensity) — No Photons Striking Emitter C', 400, 32);
      } else if (!ph.isEmitting) {
        ctx.fillStyle = '#fb7185';
        ctx.fillText(
          `NO EMISSION: hf (${ph.photonEnergyEv.toFixed(2)} eV) < φ₀ (${ph.phi0Ev.toFixed(2)} eV) — Need λ ≤ ${Math.round(ph.thresholdWavelengthNm)} nm`,
          400,
          32
        );
      } else if (volt <= -ph.stoppingPotentialV) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(
          `STOPPING POTENTIAL REACHED: V (${volt.toFixed(2)} V) ≤ −Vs (−${ph.stoppingPotentialV.toFixed(2)} V) → I = 0.00 µA`,
          400,
          32
        );
      } else {
        ctx.fillStyle = '#34d399';
        ctx.fillText(
          `PHOTOEMISSION ACTIVE: KE_max = ${ph.keMaxEv.toFixed(2)} eV  |  Stopping Potential Vs = ${ph.stoppingPotentialV.toFixed(2)} V`,
          400,
          32
        );
      }

      ctx.restore();
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('mousemove', handleCanvasMove);
    };
  }, [onTogglePolarity]);

  return (
    <div className="relative w-full aspect-[16/8.6] max-h-[430px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

