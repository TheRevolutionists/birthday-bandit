const sceneSound = (() => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const dialogueTracks = new Map(Array.from(document.querySelectorAll('audio[data-voice]'), track => [track.dataset.voice, track]));
  const preference = 'birthday-bandit-muted';
  let muted = false;
  let context;
  let noiseBuffer;
  let activeChannel;
  let activeDialogue;
  let cueVersion = 0;

  try {
    muted = localStorage.getItem(preference) === 'true';
  } catch {
    // The toggle also works when the browser blocks local storage.
  }

  function connectEnvelope(source, channel, at, duration, volume) {
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.linearRampToValueAtTime(volume, at + .008);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    source.connect(envelope).connect(channel);
  }

  function tone(channel, at, frequency, duration, { end = frequency, type = 'sine', volume = .23 } = {}) {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    oscillator.frequency.exponentialRampToValueAtTime(end, at + duration);
    connectEnvelope(oscillator, channel, at, duration, volume);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }

  function burst(channel, at, frequency, duration, { type = 'bandpass', volume = .3 } = {}) {
    if (!noiseBuffer) {
      noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .35), context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    }

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    source.buffer = noiseBuffer;
    filter.type = type;
    filter.frequency.value = frequency;
    source.connect(filter);
    connectEnvelope(filter, channel, at, duration, volume);
    source.start(at);
    source.stop(at + duration);
  }

  const cues = {
    street(channel, at) {
      // A radio chirp and a short burst of static.
      tone(channel, at, 980, .07, { type: 'triangle', volume: .19 });
      tone(channel, at + .08, 740, .12, { type: 'triangle', volume: .17 });
      burst(channel, at + .09, 2300, .17, { volume: .38 });
    },
    evidence(channel, at) {
      // A few sheets of paper and a rising clue chime.
      burst(channel, at, 1850, .13, { volume: .48 });
      burst(channel, at + .09, 2500, .14, { volume: .38 });
      tone(channel, at + .21, 392, .16, { type: 'triangle' });
      tone(channel, at + .32, 588, .34, { type: 'triangle' });
    },
    chase(channel, at, duration) {
      // Keep the running footsteps under the dialogue, then let the skid finish the joke.
      for (const step of [0, .12, .24, .35]) {
        tone(channel, at + step, 114, .085, { end: 61, volume: .14 });
        burst(channel, at + step, 400, .062, { volume: .13 });
      }
      const skid = at + (Number.isFinite(duration) ? duration : 2.8);
      tone(channel, skid, 940, .19, { end: 285, type: 'triangle', volume: .26 });
      tone(channel, skid + .17, 224, .14, { end: 76, volume: .36 });
      burst(channel, skid + .17, 900, .17, { type: 'lowpass', volume: .42 });
    },
    capture(channel, at) {
      // A box landing, followed by the BUSTED stamp.
      tone(channel, at + .27, 172, .16, { end: 95, type: 'triangle' });
      burst(channel, at + .30, 1450, .085, { volume: .36 });
      burst(channel, at + .43, 2900, .08, { volume: .37 });
      tone(channel, at + .76, 104, .23, { end: 51, type: 'triangle', volume: .39 });
      burst(channel, at + .76, 480, .14, { type: 'lowpass', volume: .42 });
    },
    party(channel, at) {
      burst(channel, at, 1050, .16, { type: 'lowpass', volume: .5 });
      const melody = [[.07, 392], [.17, 523], [.27, 659], [.39, 587], [.54, 784]];
      for (const [offset, frequency] of melody) {
        tone(channel, at + offset, frequency, .25, { type: 'triangle', volume: .27 });
      }
      tone(channel, at + .54, 523, .42, { type: 'triangle', volume: .16 });
      tone(channel, at + .54, 659, .42, { volume: .16 });
    }
  };

  function stopCue() {
    activeDialogue?.pause();
    activeDialogue = undefined;
    if (!activeChannel) return;
    const channel = activeChannel;
    const now = context.currentTime;
    channel.gain.setTargetAtTime(0, now, .007);
    window.setTimeout(() => channel.disconnect(), 40);
    activeChannel = undefined;
  }

  async function play(scene) {
    if (muted) return;
    const version = ++cueVersion;
    stopCue();
    const dialogue = dialogueTracks.get(scene);

    try {
      if (dialogue) {
        activeDialogue = dialogue;
        dialogue.currentTime = 0;
        dialogue.play().catch(() => {});
      }
      if (!AudioEngine) return;
      context ??= new AudioEngine();
      if (context.state !== 'running') await context.resume();
      if (version !== cueVersion || muted) return;

      const channel = context.createGain();
      channel.gain.value = .68;
      channel.connect(context.destination);
      activeChannel = channel;
      const at = context.currentTime + .018;
      cues[scene](channel, at, dialogue?.duration);
    } catch {
      // Audio availability does not affect the story controls.
    }
  }

  return {
    supported: Boolean(AudioEngine || dialogueTracks.size),
    get muted() { return muted; },
    setMuted(value) {
      muted = value;
      if (muted) {
        cueVersion += 1;
        stopCue();
      }
      try {
        localStorage.setItem(preference, String(muted));
      } catch {
        // Keep the current preference in memory if storage is unavailable.
      }
    },
    play
  };
})();
