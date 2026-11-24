import { CONSTANTS } from '../data/constants';
export function wavelengthToOptical(nm) {
  let r = 0;
  let g = 0;
  let b = 0;
  let band = 'Visible';

  if (nm < 380) {
    band = nm < 280 ? 'UV-C (Deep UV)' : 'UV-A / UV-B';
    const t = Math.max(0, Math.min(1, (nm - 200) / 180));
    r = Math.round(138 + 42 * t);
    g = Math.round(48 + 32 * t);
    b = 255;
  } else if (nm >= 380 && nm < 440) {
    band = 'Visible (Violet)';
    r = -(nm - 440) / (440 - 380);
    g = 0.0;
    b = 1.0;
  } else if (nm >= 440 && nm < 490) {
    band = 'Visible (Blue)';
    r = 0.0;
    g = (nm - 440) / (490 - 440);
    b = 1.0;
  } else if (nm >= 490 && nm < 510) {
    band = 'Visible (Cyan)';
    r = 0.0;
    g = 1.0;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    band = 'Visible (Green-Yellow)';
    r = (nm - 510) / (580 - 510);
    g = 1.0;
    b = 0.0;
  } else if (nm >= 580 && nm < 645) {
    band = 'Visible (Orange)';
    r = 1.0;
    g = -(nm - 645) / (645 - 580);
    b = 0.0;
  } else {
    band = 'Visible (Red)';
    r = 1.0;
    g = 0.0;
    b = 0.0;
  }

  if (nm >= 380 && nm <= 700) {
    let factor = 1.0;
    if (nm < 420) factor = 0.52 + (0.48 * (nm - 380)) / (420 - 380);
    const gamma = 0.82;
    r = Math.round(255 * Math.pow(r * factor, gamma));
    g = Math.round(255 * Math.pow(g * factor, gamma));
    b = Math.round(255 * Math.pow(b * factor, gamma));
  }

  return {
    rgb: `rgb(${r}, ${g}, ${b})`,
    rgba: (a) => `rgba(${r}, ${g}, ${b}, ${a})`,
    band,
  };
}

/**
 * Computes exact photocurrent (µA) for a given voltage, stopping potential, and intensity.
 */
export function computePhotocurrent(voltage, isEmitting, stoppingPotentialV, intensityPct) {
  if (!isEmitting || intensityPct <= 0 || voltage <= -stoppingPotentialV) {
    return 0;
  }
  const satCurrent = (intensityPct / 100) * 16.0; // 16.0 µA at 100% intensity
  if (voltage >= 0) {
    const satFactor = 0.85 + 0.15 * (1 - Math.exp(-voltage / 0.75));
    return satCurrent * satFactor;
  }
  const frac = Math.pow((voltage + stoppingPotentialV) / stoppingPotentialV, 1.35);
  return satCurrent * 0.85 * Math.max(0, Math.min(1, frac));
}

