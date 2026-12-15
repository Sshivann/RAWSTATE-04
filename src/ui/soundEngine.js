/**
 * Synthesize an opt-in, muted-by-default ambient analog drone and subtle tactile UI clicks.
 * AudioContext is initialized lazily only after an explicit user unmute action.
 */
export function createSoundEngine({ toggleBtn = null } = {}) {
  let enabled = false;
  let audioCtx = null;
  let droneGain = null;
  let droneOsc = null;

  function syncButton() {
    if (!toggleBtn) return;
    toggleBtn.textContent = enabled ? 'SFX: ON' : 'SFX: OFF';
    toggleBtn.setAttribute('aria-pressed', String(enabled));
    toggleBtn.classList.toggle('is-active', enabled);
  }

  function ensureContext() {
    if (audioCtx) return audioCtx;
    const Ctx =
      typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
    return audioCtx;
  }

  function startAmbientDrone() {
    const ctx = ensureContext();
    if (!ctx || droneOsc) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 54;
      filter.type = 'lowpass';
      filter.frequency.value = 115;
      gain.gain.value = 0.015;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      droneOsc = osc;
      droneGain = gain;
    } catch {
      // Ignore audio hardware restrictions.
    }
  }

  function stopAmbientDrone() {
    if (droneGain && audioCtx) {
      try {
        droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.05);
      } catch {
        // Ignore ramp failure.
      }
    }
  }

  function playBurst(freq, durationSec, peakGain = 0.045) {
    if (!enabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.4), ctx.currentTime + durationSec);
      gain.gain.setValueAtTime(peakGain, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec + 0.01);
    } catch {
      // Ignore synthesis error cleanly.
    }
  }

  function playClick() {
    playBurst(780, 0.018, 0.035);
  }

  function playWipe() {
    playBurst(210, 0.045, 0.05);
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (enabled) {
      const ctx = ensureContext();
      ctx?.resume?.().catch(() => {});
      startAmbientDrone();
      if (droneGain && ctx) {
        try {
          droneGain.gain.setTargetAtTime(0.015, ctx.currentTime, 0.08);
        } catch {
          // Ignore gain error.
        }
      }
      playClick();
    } else {
      stopAmbientDrone();
    }
    syncButton();
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function handleBtnClick() {
    toggle();
  }

  toggleBtn?.addEventListener('click', handleBtnClick);
  syncButton();

  return {
    isEnabled: () => enabled,
    toggle,
    setEnabled,
    playClick,
    playWipe,
    destroy: () => {
      toggleBtn?.removeEventListener('click', handleBtnClick);
      try {
        droneOsc?.stop();
        audioCtx?.close?.();
      } catch {
        // Ignore close failure.
      }
      droneOsc = null;
      droneGain = null;
      audioCtx = null;
    },
  };
}
