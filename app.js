// --- SETTINGS STATE & LOCALSTORAGE ---
const DEFAULT_SETTINGS = {
  masterVolume: 80,
  sfxEnabled: true,
  musicEnabled: false,
  musicVolume: 50,
  musicType: 'drone', // 'drone', 'nebula', 'quantum', 'pulsar', 'supernova'
  particleCount: 75,
  particleSpeed: 2, // 1 to 5
  theme: 'orange', // 'cyan', 'purple', 'green'
  difficulty: 'medium', // 'easy', 'medium', 'hard'
  username: 'Matçıler',
  perfMode: false,
  smartBoardScaling: false
};

let settings = { ...DEFAULT_SETTINGS };

// --- CACHED THEME ACCENT RGB FOR CANVAS PERFORMANCE & THEME COMPATIBILITY ---
let mCachedThemeAccentRGB = '255, 123, 0';

function updateCachedThemeAccentRGB() {
  const fallback = {
    orange: '255, 123, 0',
    blue: '0, 210, 255',
    pink: '255, 0, 127'
  };
  const activeTheme = settings.theme || 'cyan';
  mCachedThemeAccentRGB = fallback[activeTheme];
  
  try {
    const val = getComputedStyle(document.body).getPropertyValue('--theme-accent-rgb').trim();
    if (val) {
      mCachedThemeAccentRGB = val;
    }
  } catch (e) {
    // DOM not fully ready, uses fallback
  }
}


function loadSettings() {
  const saved = localStorage.getItem('matematik_games_settings');
  if (saved) {
    try {
      settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      console.warn("Could not parse settings, resetting to default.");
    }
  }
  updateCachedThemeAccentRGB();
  
  // One-time clear of all leaderboards as requested by the user
  if (!localStorage.getItem('matematik_leaderboards_cleared_v4')) {
    localStorage.removeItem('matematik_games_leaderboard');
    localStorage.removeItem('matematik_energies_leaderboard');
    localStorage.removeItem('matematik_elements_leaderboard');
    localStorage.setItem('matematik_leaderboards_cleared_v4', 'true');
  }
  
  // Apply scaling based on loaded settings
  setTimeout(updateScaling, 100);
}

function saveSettingsToStorage() {
  localStorage.setItem('matematik_games_settings', JSON.stringify(settings));
}


// --- WEB AUDIO SYNTHESIZER ENGINE ---
let audioCtx = null;
let musicSynth = {
  osc1: null,
  osc2: null,
  osc3: null,
  filter: null,
  lfo: null,
  lfoGain: null,
  gainNode: null,
  intervalId: null,
  beepInterval: null,
  customNodes: [] // List of extra nodes to disconnect on stop
};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Master SFX volume multiplier
function getSFXVolume() {
  return settings.sfxEnabled ? (settings.masterVolume / 100) * 0.15 : 0;
}

// Synthesize a sci-fi hover sound
function playHoverSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(350, audioCtx.currentTime + 0.1);
  
  gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.1);
}

// Synthesize a sci-fi click/select sound
function playClickSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc1.connect(gainNode);
  osc2.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(300, audioCtx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.12);
  
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(500, audioCtx.currentTime);
  osc2.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.12);
  
  gainNode.gain.setValueAtTime(vol * 1.5, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
  
  osc1.start(audioCtx.currentTime);
  osc2.start(audioCtx.currentTime);
  osc1.stop(audioCtx.currentTime + 0.12);
  osc2.stop(audioCtx.currentTime + 0.12);
}

// Synthesize a retro switch/transition sound
function playSwitchSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(700, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.3);
  
  gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.3);
}

// Synthesize a tick sound for wheel boundary crossing
function playTickSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, audioCtx.currentTime);
  osc.frequency.setValueAtTime(450, audioCtx.currentTime + 0.02);
  
  gainNode.gain.setValueAtTime(vol * 0.45, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.04);
}

// Synthesize a spin/whirring sound for the wheel
function playSpinSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(120, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(320, audioCtx.currentTime + 1.2);
  
  gainNode.gain.setValueAtTime(vol * 0.35, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 1.2);
}

// Synthesize Millionaire CORRECT answer chime (C5 -> G5)
function playCorrectAnswerSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
  osc1.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.15); // G5
  
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(1046.5, audioCtx.currentTime); // C6
  osc2.frequency.setValueAtTime(1567.98, audioCtx.currentTime + 0.15); // G6
  
  gain.gain.setValueAtTime(vol * 2.0, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
  
  osc1.start(audioCtx.currentTime);
  osc2.start(audioCtx.currentTime);
  osc1.stop(audioCtx.currentTime + 0.6);
  osc2.stop(audioCtx.currentTime + 0.6);
}

// Synthesize Millionaire WRONG answer buzz
function playWrongAnswerSound() {
  const vol = getSFXVolume();
  if (vol === 0) return;
  initAudio();
  
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(130, audioCtx.currentTime);
  osc1.frequency.linearRampToValueAtTime(80, audioCtx.currentTime + 0.65);
  
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(131.5, audioCtx.currentTime);
  osc2.frequency.linearRampToValueAtTime(80.5, audioCtx.currentTime + 0.65);
  
  gain.gain.setValueAtTime(vol * 2.5, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.7);
  
  osc1.start(audioCtx.currentTime);
  osc2.start(audioCtx.currentTime);
  osc1.stop(audioCtx.currentTime + 0.7);
  osc2.stop(audioCtx.currentTime + 0.7);
}

// Dynamic Echo/Feedback Delay Loop Creator (For warm, cinematic melodies)
function createSpaceDelay(sourceNode, delayTime = 0.45, feedbackGain = 0.4) {
  const delayNode = audioCtx.createDelay(2.0);
  const feedbackNode = audioCtx.createGain();
  
  delayNode.delayTime.setValueAtTime(delayTime, audioCtx.currentTime);
  feedbackNode.gain.setValueAtTime(feedbackGain, audioCtx.currentTime);
  
  // Feedback loop routing
  sourceNode.connect(delayNode);
  delayNode.connect(feedbackNode);
  feedbackNode.connect(delayNode);
  
  // Connect delay outputs to destination or master volume node
  if (musicSynth.gainNode) {
    delayNode.connect(musicSynth.gainNode);
  } else {
    delayNode.connect(audioCtx.destination);
  }
  
  // Save for deletion cleanup
  musicSynth.customNodes.push(delayNode, feedbackNode);
  return delayNode;
}

// Synthesize Ambient Space Music (Warm cinematic chords and echoes)
function startAmbientMusic() {
  if (musicSynth.osc1) return; // Already running
  initAudio();

  // 1. Gain Node for Music Volume Control
  musicSynth.gainNode = audioCtx.createGain();
  updateMusicVolumeNode();
  musicSynth.gainNode.connect(audioCtx.destination);

  const type = settings.musicType;

  if (type === 'drone') {
    // Kozmik Uğultu (Sakin Drone - Filtered soft hum + slow sweeps)
    musicSynth.filter = audioCtx.createBiquadFilter();
    musicSynth.filter.type = 'lowpass';
    musicSynth.filter.frequency.setValueAtTime(120, audioCtx.currentTime);
    musicSynth.filter.connect(musicSynth.gainNode);
    
    // Add lush space echoes
    createSpaceDelay(musicSynth.filter, 0.65, 0.32);

    musicSynth.osc1 = audioCtx.createOscillator();
    musicSynth.osc1.type = 'sine';
    musicSynth.osc1.frequency.setValueAtTime(55, audioCtx.currentTime); // A1
    musicSynth.osc1.connect(musicSynth.filter);
    musicSynth.osc1.start();

    musicSynth.osc2 = audioCtx.createOscillator();
    musicSynth.osc2.type = 'triangle';
    musicSynth.osc2.frequency.setValueAtTime(82.41, audioCtx.currentTime); // E2
    musicSynth.osc2.connect(musicSynth.filter);
    musicSynth.osc2.start();

    // Slow LFO sweeping filter
    musicSynth.lfo = audioCtx.createOscillator();
    musicSynth.lfo.type = 'sine';
    musicSynth.lfo.frequency.setValueAtTime(0.04, audioCtx.currentTime);
    
    musicSynth.lfoGain = audioCtx.createGain();
    musicSynth.lfoGain.gain.setValueAtTime(30, audioCtx.currentTime);
    musicSynth.lfo.connect(musicSynth.lfoGain);
    musicSynth.lfoGain.connect(musicSynth.filter.frequency);
    musicSynth.lfo.start();

  } else if (type === 'nebula') {
    // Nebula Ezgisi (Space Hum + Ambient Piano Arpeggios)
    musicSynth.filter = audioCtx.createBiquadFilter();
    musicSynth.filter.type = 'lowpass';
    musicSynth.filter.frequency.setValueAtTime(150, audioCtx.currentTime);
    musicSynth.filter.connect(musicSynth.gainNode);

    musicSynth.osc1 = audioCtx.createOscillator();
    musicSynth.osc1.type = 'sine';
    musicSynth.osc1.frequency.setValueAtTime(55, audioCtx.currentTime); // A1
    musicSynth.osc1.connect(musicSynth.filter);
    musicSynth.osc1.start();

    musicSynth.osc2 = audioCtx.createOscillator();
    musicSynth.osc2.type = 'sine';
    musicSynth.osc2.frequency.setValueAtTime(110, audioCtx.currentTime); // A2
    musicSynth.osc2.connect(musicSynth.filter);
    musicSynth.osc2.start();

    // Trigger floating chords with warm echoes
    musicSynth.intervalId = setInterval(() => {
      if (!settings.musicEnabled) return;
      playNebulaPianoNotes();
    }, 5500);

  } else if (type === 'quantum') {
    // Kuantum Harmonisi (Pulsing warm fifths pads)
    musicSynth.filter = audioCtx.createBiquadFilter();
    musicSynth.filter.type = 'lowpass';
    musicSynth.filter.frequency.setValueAtTime(140, audioCtx.currentTime);
    musicSynth.filter.connect(musicSynth.gainNode);
    
    // Add lush space echoes
    createSpaceDelay(musicSynth.filter, 0.8, 0.28);

    musicSynth.osc1 = audioCtx.createOscillator();
    musicSynth.osc1.type = 'sine';
    musicSynth.osc1.frequency.setValueAtTime(65.41, audioCtx.currentTime); // C2
    musicSynth.osc1.connect(musicSynth.filter);
    musicSynth.osc1.start();

    musicSynth.osc2 = audioCtx.createOscillator();
    musicSynth.osc2.type = 'triangle';
    musicSynth.osc2.frequency.setValueAtTime(98.0, audioCtx.currentTime); // G2
    musicSynth.osc2.connect(musicSynth.filter);
    musicSynth.osc2.start();

    musicSynth.osc3 = audioCtx.createOscillator();
    musicSynth.osc3.type = 'sine';
    musicSynth.osc3.frequency.setValueAtTime(130.81, audioCtx.currentTime); // C3
    musicSynth.osc3.connect(musicSynth.filter);
    musicSynth.osc3.start();

    // Slow swell modulator (0.15Hz LFO)
    musicSynth.lfo = audioCtx.createOscillator();
    musicSynth.lfo.type = 'sine';
    musicSynth.lfo.frequency.setValueAtTime(0.15, audioCtx.currentTime);
    
    musicSynth.lfoGain = audioCtx.createGain();
    musicSynth.lfoGain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    musicSynth.lfo.connect(musicSynth.lfoGain);
    musicSynth.lfoGain.connect(musicSynth.gainNode.gain);
    musicSynth.lfo.start();

  } else if (type === 'pulsar') {
    // Pulsar Ritmi (Heartbeat + Echoing high pings)
    musicSynth.filter = audioCtx.createBiquadFilter();
    musicSynth.filter.type = 'lowpass';
    musicSynth.filter.frequency.setValueAtTime(150, audioCtx.currentTime);
    musicSynth.filter.connect(musicSynth.gainNode);

    musicSynth.osc1 = audioCtx.createOscillator();
    musicSynth.osc1.type = 'sine';
    musicSynth.osc1.frequency.setValueAtTime(55, audioCtx.currentTime); // A1
    musicSynth.osc1.connect(musicSynth.filter);
    musicSynth.osc1.start();

    // Rhythmic LFO modulating volume for soft heartbeat pulse
    musicSynth.lfo = audioCtx.createOscillator();
    musicSynth.lfo.type = 'sine';
    musicSynth.lfo.frequency.setValueAtTime(1.1, audioCtx.currentTime); // 1.1Hz heartbeat
    
    musicSynth.lfoGain = audioCtx.createGain();
    musicSynth.lfoGain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    musicSynth.lfo.connect(musicSynth.lfoGain);
    musicSynth.lfoGain.connect(musicSynth.gainNode.gain);
    musicSynth.lfo.start();

    // Trigger high echo pings
    musicSynth.intervalId = setInterval(() => {
      if (!settings.musicEnabled) return;
      playPulsarPing();
    }, 2800);

  } else if (type === 'supernova') {
    // Süpernova Yankıları (Resonant space waves)
    musicSynth.filter = audioCtx.createBiquadFilter();
    musicSynth.filter.type = 'lowpass';
    musicSynth.filter.frequency.setValueAtTime(160, audioCtx.currentTime);
    musicSynth.filter.Q.setValueAtTime(6, audioCtx.currentTime);
    musicSynth.filter.connect(musicSynth.gainNode);
    
    // Add lush space echoes
    createSpaceDelay(musicSynth.filter, 0.75, 0.35);

    musicSynth.osc1 = audioCtx.createOscillator();
    musicSynth.osc1.type = 'triangle';
    musicSynth.osc1.frequency.setValueAtTime(73.42, audioCtx.currentTime); // D2
    musicSynth.osc1.connect(musicSynth.filter);
    musicSynth.osc1.start();

    musicSynth.osc2 = audioCtx.createOscillator();
    musicSynth.osc2.type = 'sine';
    musicSynth.osc2.frequency.setValueAtTime(110.0, audioCtx.currentTime); // A2
    musicSynth.osc2.detune.setValueAtTime(10, audioCtx.currentTime);
    musicSynth.osc2.connect(musicSynth.filter);
    musicSynth.osc2.start();

    // Slow sweeping LFO modulating cutoff to simulate solar wind
    musicSynth.lfo = audioCtx.createOscillator();
    musicSynth.lfo.type = 'sine';
    musicSynth.lfo.frequency.setValueAtTime(0.05, audioCtx.currentTime);

    musicSynth.lfoGain = audioCtx.createGain();
    musicSynth.lfoGain.gain.setValueAtTime(50, audioCtx.currentTime);
    musicSynth.lfo.connect(musicSynth.lfoGain);
    musicSynth.lfoGain.connect(musicSynth.filter.frequency);
    musicSynth.lfo.start();
  }

  // Periodic random space beeps (only on non-rhythmic tracks)
  if (type !== 'pulsar' && type !== 'nebula') {
    musicSynth.beepInterval = setInterval(() => {
      if (!settings.musicEnabled) return;
      playSpaceBeep();
    }, 8000);
  }
}

function stopAmbientMusic() {
  if (musicSynth.osc1) {
    try {
      musicSynth.osc1.stop();
      if (musicSynth.osc2) musicSynth.osc2.stop();
      if (musicSynth.osc3) musicSynth.osc3.stop();
      if (musicSynth.lfo) musicSynth.lfo.stop();
      
      musicSynth.osc1.disconnect();
      if (musicSynth.osc2) musicSynth.osc2.disconnect();
      if (musicSynth.osc3) musicSynth.osc3.disconnect();
      if (musicSynth.lfo) musicSynth.lfo.disconnect();
      if (musicSynth.lfoGain) musicSynth.lfoGain.disconnect();
      if (musicSynth.filter) musicSynth.filter.disconnect();
      musicSynth.gainNode.disconnect();
    } catch (e) {
      // safe guard
    }
    
    // Cleanup delay nodes
    musicSynth.customNodes.forEach(node => {
      try { node.disconnect(); } catch (err) {}
    });
    musicSynth.customNodes = [];

    musicSynth.osc1 = null;
    musicSynth.osc2 = null;
    musicSynth.osc3 = null;
    musicSynth.lfo = null;
    musicSynth.filter = null;
    musicSynth.gainNode = null;
  }
  if (musicSynth.intervalId) {
    clearInterval(musicSynth.intervalId);
    musicSynth.intervalId = null;
  }
  if (musicSynth.beepInterval) {
    clearInterval(musicSynth.beepInterval);
    musicSynth.beepInterval = null;
  }
}

function restartAmbientMusic() {
  if (settings.musicEnabled) {
    stopAmbientMusic();
    startAmbientMusic();
  }
}

function updateMusicVolumeNode() {
  if (musicSynth.gainNode) {
    const vol = (settings.musicVolume / 100) * (settings.masterVolume / 100) * 0.22;
    musicSynth.gainNode.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.1);
  }
}

// Nebula Piano: Warm echoing pentatonic melodies
function playNebulaPianoNotes() {
  initAudio();
  const notes = [220, 261.63, 293.66, 329.63, 392.00, 440, 523.25]; // A3, C4, D4, E4, G4, A4, C5
  // Pick 3 notes to play sequentially
  const speed = 0.35;
  const vol = (settings.musicVolume / 100) * (settings.masterVolume / 100) * 0.04;
  
  for (let i = 0; i < 3; i++) {
    const timeOffset = audioCtx.currentTime + (i * speed);
    const noteFreq = notes[Math.floor(Math.random() * notes.length)];
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(musicSynth.gainNode);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(noteFreq, timeOffset);
    
    gainNode.gain.setValueAtTime(0, timeOffset);
    gainNode.gain.linearRampToValueAtTime(vol, timeOffset + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, timeOffset + 2.5);
    
    // Add delay/echo to each note
    createSpaceDelay(gainNode, 0.4, 0.45);
    
    osc.start(timeOffset);
    osc.stop(timeOffset + 2.6);
  }
}

// Pulsar Ping: High echoes pinging in rhythm
function playPulsarPing() {
  initAudio();
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(musicSynth.gainNode);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 ping
  
  const vol = (settings.musicVolume / 100) * (settings.masterVolume / 100) * 0.02;
  gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.8);
  
  // Echo routing
  createSpaceDelay(gainNode, 0.5, 0.5);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.9);
}

function playSpaceBeep() {
  initAudio();
  const notes = [440, 523.25, 587.33, 659.25, 783.99, 880];
  const randomFreq = notes[Math.floor(Math.random() * notes.length)];
  
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.connect(gainNode);
  gainNode.connect(musicSynth.gainNode);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(randomFreq, audioCtx.currentTime);
  
  const vol = (settings.musicVolume / 100) * (settings.masterVolume / 100) * 0.02;
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(vol, audioCtx.currentTime + 0.5);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0);
  
  createSpaceDelay(gainNode, 0.6, 0.35);
  
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 3.1);
}


// --- PARTICLE BACKGROUND ENGINE (MATHEMATICS GRAPHICS) ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let mouse = { x: null, y: null, radius: 150 };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function updateScaling() {
  if (settings.smartBoardScaling) {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    
    const targetWidth = 1240;
    const targetHeight = 900;
    
    const scaleX = vw / targetWidth;
    const scaleY = vh / targetHeight;
    
    let scale = Math.min(scaleX, scaleY);
    
    if (scale > 1.2) scale = 1.2;
    if (scale < 0.3) scale = 0.3;
    
    document.body.style.zoom = scale;
    
    const bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas) {
      bgCanvas.style.zoom = 1 / scale;
    }
  } else {
    document.body.style.zoom = '';
    const bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas) {
      bgCanvas.style.zoom = '';
    }
  }
}

class Particle {
  constructor() {
    this.reset(true);
  }

  reset(randomizePos = false) {
    this.x = randomizePos ? Math.random() * canvas.width : (Math.random() > 0.5 ? 0 : canvas.width);
    this.y = randomizePos ? Math.random() * canvas.height : Math.random() * canvas.height;
    
    const baseSpeed = 0.15 + (settings.particleSpeed * 0.12);
    this.vx = (Math.random() - 0.5) * baseSpeed;
    this.vy = (Math.random() - 0.5) * baseSpeed;
    
    const mathSymbols = ['+', '-', '×', '÷', '=', 'π', '∑', '∫', 'x', 'y', 'z', 'f(x)', '%', '√', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'α', 'β', 'θ', '∞', '∆', '∅', '≈'];
    this.symbol = mathSymbols[Math.floor(Math.random() * mathSymbols.length)];
    this.fontSize = Math.floor(Math.random() * 12) + 12; // 12px to 24px
    this.radius = this.fontSize / 2;
    this.color = Math.random() > 0.5 ? `rgba(${mCachedThemeAccentRGB}, 0.5)` : 'rgba(255, 0, 127, 0.4)';
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

    if (mouse.x !== null && mouse.y !== null && !settings.perfMode) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        const angle = Math.atan2(dy, dx);
        this.x += Math.cos(angle) * force * 1.5;
        this.y += Math.sin(angle) * force * 1.5;
      }
    }
  }

  draw() {
    ctx.font = `${this.fontSize}px 'Orbitron', sans-serif`;
    ctx.fillStyle = this.color;
    if (!settings.perfMode) {
      ctx.shadowBlur = 6;
      ctx.shadowColor = this.color;
    }
    ctx.fillText(this.symbol, this.x, this.y);
    ctx.shadowBlur = 0;
  }
}

function adjustParticleCount() {
  const currentCount = particles.length;
  const targetCount = settings.particleCount;
  
  if (currentCount < targetCount) {
    for (let i = currentCount; i < targetCount; i++) {
      particles.push(new Particle());
    }
  } else if (currentCount > targetCount) {
    particles.splice(targetCount);
  }
}

function updateParticleSpeeds() {
  particles.forEach(p => {
    const baseSpeed = 0.15 + (settings.particleSpeed * 0.12);
    const angle = Math.atan2(p.vy, p.vx);
    p.vx = Math.cos(angle) * baseSpeed;
    p.vy = Math.sin(angle) * baseSpeed;
  });
}

function drawConnections() {
  if (settings.perfMode) return;

  const maxDistance = 120;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < maxDistance) {
        const alpha = (1 - dist / maxDistance) * 0.15;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(${mCachedThemeAccentRGB}, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    if (mouse.x !== null && mouse.y !== null) {
      const dx = particles[i].x - mouse.x;
      const dy = particles[i].y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < mouse.radius) {
        const alpha = (1 - dist / mouse.radius) * 0.25;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(255, 0, 127, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  particles.forEach(p => {
    p.update();
    p.draw();
  });

  drawConnections();
  requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
  resizeCanvas();
  adjustParticleCount();
  updateScaling();
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});



// --- GAME STATE VARIABLES ---
let mCurrentLevel = 1;      // Level 1 to 15
let mCurrentQuestion = null; // Active question object
let mGameActive = false;
let mTimerCount = 30;
let mTimerInterval = null;
let mLockInput = false;      // Input safety during correct/wrong highlighting
let mUsedJokers = { fifty: false, phone: false, audience: false, double: false };
let mDoubleAnswerActive = false;
let mPhoneTimerCount = 30;
let mPhoneTimerInterval = null;
let mActiveVoteOption = "A";


// --- GLOBAL WHEEL OF FORTUNE STATE ---
let gSkipIntroPanels = true;
let isSpinning = false;
let currentWheelAngle = 0;
let selectedGame = null;
let wheelAnimId = null;

// --- SCREEN SWITCH ROUTING ENGINE ---
const screens = document.querySelectorAll('.screen');
const gameCards = document.querySelectorAll('.game-card');
const backButtons = document.querySelectorAll('.back-btn');
const playAgainButtons = document.querySelectorAll('.game-content-placeholder .play-btn');

function switchScreen(targetScreenId) {
  playSwitchSound();
  
  // Safety reset for Millionaire, Energies & Elements Games if exit screen
  if (targetScreenId === 'main-menu-screen') {
    endMillionaireGame();
    endEnergiesGame(false);
    endElementsGame(false);
    
    // Reset Wheel and card highlight states
    resetWheelState();
  }
  
  screens.forEach(screen => {
    if (screen.id === targetScreenId) {
      screen.style.display = 'flex';
      setTimeout(() => {
        screen.classList.add('active');
        // If entering game screens, show name panels first!
        if (targetScreenId === 'millionaire-screen') {
          if (gSkipIntroPanels) {
            if (mIntroPanel) mIntroPanel.classList.remove('active');
            startMillionaireGameInternal();
          } else {
            showIntroNamePanel();
          }
        } else if (targetScreenId === 'energies-screen') {
          if (gSkipIntroPanels) {
            if (eIntroPanel) eIntroPanel.classList.remove('active');
            startEnergiesGameInternal();
          } else {
            showEnergiesIntroPanel();
          }
        } else if (targetScreenId === 'elements-screen') {
          if (gSkipIntroPanels) {
            if (elIntroPanel) elIntroPanel.classList.remove('active');
            startElementsGameInternal();
          } else {
            showElementsIntroPanel();
          }
        }
      }, 50);
    } else {
      screen.classList.remove('active');
      setTimeout(() => {
        screen.style.display = 'none';
      }, 500);
    }
  });
}

// Game cards click triggers
gameCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    if (!card.classList.contains('card-disabled')) {
      playHoverSound();
    }
  });
  
  card.addEventListener('click', () => {
    if (isSpinning) return;
    const game = card.getAttribute('data-game');
    
    // Check if the wheel has been spun and this specific game has been selected
    if (!selectedGame || selectedGame !== game) {
      return;
    }
    
    if (game === 'elements') {
      return;
    }
    
    playClickSound();
    switchScreen(`${game}-screen`);
  });
});

// --- WHEEL OF FORTUNE CORE LOGIC ---
function getGameAtAngle(angle) {
  // Normalize angle to [0, 360)
  let normAngle = (-90 - angle) % 360;
  if (normAngle < 0) normAngle += 360;
  
  const sliceIndex = Math.floor(normAngle / 40) % 9;
  
  // Mapping index to game:
  // Slices 0, 2, 3, 6, 8 -> Matçı ('millionaire')
  // Slices 1, 4, 5, 7 -> Sudoku ('energies')
  if (sliceIndex === 0 || sliceIndex === 2 || sliceIndex === 3 || sliceIndex === 6 || sliceIndex === 8) {
    return 'millionaire';
  } else {
    return 'energies';
  }
}

function highlightGameCard(game) {
  gameCards.forEach(card => {
    const cardGame = card.getAttribute('data-game');
    if (cardGame === game && game !== 'elements') {
      card.classList.add('glow-active');
      card.classList.remove('card-disabled');
    } else {
      card.classList.remove('glow-active');
      card.classList.add('card-disabled');
    }
  });
}

function finalizeSelection(game) {
  selectedGame = game;
  highlightGameCard(game);
  
  // Update play buttons on menu cards
  gameCards.forEach(card => {
    const cardGame = card.getAttribute('data-game');
    const btn = card.querySelector('.play-btn');
    if (cardGame === game && game !== 'elements') {
      if (btn) btn.textContent = 'BAŞLAT! 🚀';
    } else {
      if (btn) {
        if (cardGame === 'elements') {
          btn.textContent = 'Yakında';
        } else {
          btn.textContent = 'Oyna';
        }
      }
    }
  });
  
  const spinBtn = document.getElementById('wheel-spin-btn');
  if (spinBtn) {
    spinBtn.textContent = 'TEKRAR ÇEVİR 🔄';
    spinBtn.style.pointerEvents = 'all';
    spinBtn.style.opacity = '1';
  }
  
  const launchBtn = document.getElementById('wheel-play-btn');
  if (launchBtn) {
    if (game === 'elements') {
      launchBtn.style.display = 'none';
    } else {
      let gameTitle = "Oyunu";
      if (game === 'millionaire') gameTitle = "Kim Matçı Olmak İster";
      else if (game === 'energies') gameTitle = "Sudoku İmparatorluğu";
      
      launchBtn.textContent = `${gameTitle} Başlat! 🚀`;
      launchBtn.style.display = 'inline-block';
    }
  }
}

function resetWheelState() {
  selectedGame = null;
  const launchBtn = document.getElementById('wheel-play-btn');
  if (launchBtn) launchBtn.style.display = 'none';
  
  const spinBtn = document.getElementById('wheel-spin-btn');
  if (spinBtn) {
    spinBtn.textContent = 'ÇARKI ÇEVİR';
    spinBtn.style.pointerEvents = 'all';
    spinBtn.style.opacity = '1';
  }
  
  gameCards.forEach(card => {
    card.classList.remove('glow-active');
    card.classList.add('card-disabled');
    
    const btn = card.querySelector('.play-btn');
    if (btn) {
      const cardGame = card.getAttribute('data-game');
      if (cardGame === 'elements') {
        btn.textContent = 'Yakında';
      } else {
        btn.textContent = 'Oyna';
      }
    }
  });
}

function spinWheel() {
  if (isSpinning) return;
  isSpinning = true;
  selectedGame = null;
  
  const launchBtn = document.getElementById('wheel-play-btn');
  if (launchBtn) launchBtn.style.display = 'none';
  
  const spinBtn = document.getElementById('wheel-spin-btn');
  if (spinBtn) {
    spinBtn.textContent = 'DÖNÜYOR...';
    spinBtn.style.pointerEvents = 'none';
    spinBtn.style.opacity = '0.6';
  }
  
  playSpinSound();
  
  const games = ['millionaire', 'energies'];
  const targetGame = games[Math.floor(Math.random() * games.length)];
  
  let targetAngleOffset = 0;
  const offsets = {
    millionaire: [10, 130, 170, 250, 290],
    energies: [50, 90, 210, 330]
  };
  const possibleOffsets = offsets[targetGame];
  targetAngleOffset = possibleOffsets[Math.floor(Math.random() * possibleOffsets.length)];
  
  const minRotations = 4;
  const maxRotations = 6;
  const rotations = Math.floor(minRotations + Math.random() * (maxRotations - minRotations + 1));
  const startAngle = currentWheelAngle % 360;
  const totalSpin = rotations * 360 + (targetAngleOffset - startAngle);
  const targetAngle = currentWheelAngle + totalSpin;
  
  const duration = 4000;
  const startTime = performance.now();
  
  let lastTickGame = getGameAtAngle(startAngle);
  
  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    const ease = 1 - Math.pow(1 - progress, 3);
    const angle = startAngle + totalSpin * ease;
    currentWheelAngle = angle;
    
    const svg = document.getElementById('wheel-svg');
    if (svg) {
      svg.style.transform = `rotate(${angle}deg)`;
    }
    
    const currentGame = getGameAtAngle(angle);
    highlightGameCard(currentGame);
    
    if (currentGame !== lastTickGame) {
      playTickSound();
      lastTickGame = currentGame;
    }
    
    if (progress < 1) {
      wheelAnimId = requestAnimationFrame(animate);
    } else {
      isSpinning = false;
      finalizeSelection(targetGame);
    }
  }
  
  wheelAnimId = requestAnimationFrame(animate);
}

// Back buttons
backButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-target');
    switchScreen(target);
  });
});

// Inner buttons (inside placeholders)
playAgainButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-target');
    switchScreen(target);
  });
});


// --- MILLIONAIRE GAME ENGINE LOGIC ---
const mQuestionText = document.getElementById('m-question-text');
const mAnswerBtns = document.querySelectorAll('.m-answer-btn');
const mLadderSteps = document.querySelectorAll('.ladder-step');
const mTimerText = document.getElementById('m-timer-counter');
const mTimerWrapper = document.getElementById('m-timer-wrapper');

// Overlays
const mIntroPanel = document.getElementById('m-intro-panel');
const mPlayerNameInput = document.getElementById('m-player-name-input');
const mStartBtn = document.getElementById('m-start-btn');

const mGameoverPanel = document.getElementById('m-gameover-panel');
const mGameoverTitle = document.getElementById('m-gameover-title');
const mGameoverMessage = document.getElementById('m-gameover-message');
const mLeaderboardBody = document.getElementById('leaderboard-body');
const mRestartBtn = document.getElementById('m-restart-btn');
const mExitBtn = document.getElementById('m-exit-btn');
const mCashoutBtn = document.getElementById('m-cashout-btn');

const welcomeText = document.getElementById('menu-welcome-text');

// Show the username entry dialog
function showIntroNamePanel() {
  mGameActive = false;
  mLockInput = true;
  clearInterval(mTimerInterval);
  
  mIntroPanel.classList.add('active');
  mGameoverPanel.classList.remove('active');
  
  // Seed name input field
  mPlayerNameInput.value = settings.username;
}

// Start button trigger inside Name Dialog
mStartBtn.addEventListener('click', () => {
  const enteredName = mPlayerNameInput.value.trim();
  if (enteredName) {
    settings.username = enteredName;
    saveSettingsToStorage();
    welcomeText.textContent = `Hoş geldin, ${settings.username}! Sayılarla oyna, denklemleri çöz ve geometriyi keşfet!`;
  }
  
  playClickSound();
  mIntroPanel.classList.remove('active');
  startMillionaireGameInternal();
});

function startMillionaireGameInternal() {
  mCurrentLevel = 1;
  mGameActive = true;
  mLockInput = false;
  
  mUsedJokers = { fifty: false, phone: false, audience: false, double: false };
  mDoubleAnswerActive = false;
  
  const doubleBanner = document.getElementById('m-double-active-banner');
  if (doubleBanner) doubleBanner.classList.add('hidden');
  
  clearInterval(mPhoneTimerInterval);
  mPhoneTimerInterval = null;
  const phoneWrapper = document.getElementById('m-phone-timer-wrapper');
  if (phoneWrapper) phoneWrapper.classList.add('hidden');
  const audResults = document.getElementById('m-audience-results');
  if (audResults) audResults.classList.add('hidden');
  
  // Reset all jokers cross lines
  document.querySelectorAll('.m-joker').forEach(joker => {
    joker.classList.remove('used');
  });

  loadLevelQuestion();
}

function endMillionaireGame() {
  mGameActive = false;
  mLockInput = false;
  clearInterval(mTimerInterval);
  clearInterval(mPhoneTimerInterval);
  mPhoneTimerInterval = null;
}

function loadLevelQuestion() {
  if (!mGameActive) return;

  mLockInput = false;

  const audResults = document.getElementById('m-audience-results');
  if (audResults) audResults.classList.add('hidden');
  
  const doubleBanner = document.getElementById('m-double-active-banner');
  if (doubleBanner) doubleBanner.classList.add('hidden');

  // Retrieve current level question list
  const questionPool = QUESTION_DATABASE[mCurrentLevel];
  if (!questionPool || questionPool.length === 0) {
    console.error(`Question pool for level ${mCurrentLevel} is empty.`);
    return;
  }

  // Pick a random question from this pool (1 of 10)
  const randomIndex = Math.floor(Math.random() * questionPool.length);
  mCurrentQuestion = questionPool[randomIndex];

  // Write content to HTML
  mQuestionText.textContent = mCurrentQuestion.q;
  for (let i = 0; i < 4; i++) {
    const valSpan = document.getElementById(`ans-${i}`);
    if (valSpan) {
      valSpan.textContent = mCurrentQuestion.options[i];
    }
    // Clean old flash classes and restore interaction state
    mAnswerBtns[i].classList.remove('correct-flash', 'incorrect-flash');
    mAnswerBtns[i].style.pointerEvents = 'auto';
    mAnswerBtns[i].style.opacity = '1';
  }

  // Double Answer Joker only appears at level 10+
  const doubleJokerBtn = document.getElementById('joker-double');
  if (doubleJokerBtn) {
    if (mCurrentLevel >= 10) {
      doubleJokerBtn.style.display = 'flex';
    } else {
      doubleJokerBtn.style.display = 'none';
    }
  }

  // Update Money Ladder display classes
  mLadderSteps.forEach(step => {
    step.classList.remove('active');
    const lvlNum = parseInt(step.getAttribute('data-level'));
    if (lvlNum === mCurrentLevel) {
      step.classList.add('active');
      step.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // SMART TIMER RULES:
  // Levels 1-10: 30s timer active.
  // Levels 11-15 (insanely hard): No timer, timer hidden.
  mTimerWrapper.classList.remove('hidden');
  mTimerCount = 60;
  mTimerText.textContent = mTimerCount;
  startQuestionTimer();
}

function startQuestionTimer() {
  clearInterval(mTimerInterval);
  updateTimerSVG(mTimerCount);
  mTimerText.classList.remove('timer-low');

  mTimerInterval = setInterval(() => {
    if (!mGameActive || mLockInput) return;
    
    mTimerCount--;
    mTimerText.textContent = mTimerCount;
    updateTimerSVG(mTimerCount);
    
    if (mTimerCount <= 5) {
      mTimerText.classList.add('timer-low');
    } else {
      mTimerText.classList.remove('timer-low');
    }

    if (mTimerCount <= 0) {
      clearInterval(mTimerInterval);
      mLockInput = true;
      playWrongAnswerSound();
      
      // Auto highlight correct answer in green
      mAnswerBtns[mCurrentQuestion.answer].classList.add('correct-flash');
      
      // Timer runout is a loss. Calculate drop-back prize
      setTimeout(() => {
        const dropPrize = calculateDropBackPrize(mCurrentLevel);
        saveScoreAndShowLeaderboard(dropPrize, "Elendi");
      }, 1500);
    }
  }, 1000);
}

// Draw the circle timer SVG offset
function updateTimerSVG(count) {
  const circle = document.querySelector('.timer-ring-circle');
  if (circle) {
    const perimeter = 2 * Math.PI * 22; // 138.2
    const offset = perimeter - (count / 60) * perimeter;
    circle.style.strokeDashoffset = offset;
  }
}

// Convert level to prize money string
function getLevelPrizeString(lvl) {
  const prizeMap = {
    0: "0 ₺",
    1: "100 ₺",
    2: "300 ₺",
    3: "500 ₺",
    4: "1.000 ₺",
    5: "2.000 ₺",
    6: "3.000 ₺",
    7: "5.000 ₺",
    8: "7.500 ₺",
    9: "15.000 ₺",
    10: "30.000 ₺",
    11: "60.000 ₺",
    12: "125.000 ₺",
    13: "250.000 ₺",
    14: "500.000 ₺",
    15: "1.000.000 ₺"
  };
  return prizeMap[lvl] || "0 ₺";
}

function calculateDropBackPrize(lvl) {
  // Drop back to last milestone baraj passed:
  // Milestones: level 5 (2.000 TL), level 10 (30.000 TL)
  if (lvl <= 5) return 0;
  if (lvl > 5 && lvl <= 10) return 2000;
  return 30000; // Passed level 10, dropped back to 30k
}

// Handle selected option clicks
mAnswerBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (!mGameActive || mLockInput) return;

    // Safety check: clear phone timer if active on click
    if (mPhoneTimerInterval) {
      clearInterval(mPhoneTimerInterval);
      mPhoneTimerInterval = null;
      const phoneWrapper = document.getElementById('m-phone-timer-wrapper');
      if (phoneWrapper) phoneWrapper.classList.add('hidden');
    }

    const selectedIdx = parseInt(btn.getAttribute('data-index'));
    
    if (selectedIdx === mCurrentQuestion.answer) {
      // CORRECT
      mLockInput = true;
      clearInterval(mTimerInterval);
      mTimerText.classList.remove('timer-low');
      mDoubleAnswerActive = false; // Reset double answer if correct
      
      const doubleBanner = document.getElementById('m-double-active-banner');
      if (doubleBanner) doubleBanner.classList.add('hidden');
      
      playCorrectAnswerSound();
      btn.classList.add('correct-flash');
      
      // Wait 1.5 seconds before loading next question
      setTimeout(() => {
        if (mCurrentLevel < 15) {
          mCurrentLevel++;
          loadLevelQuestion();
        } else {
          // WON 1.000.000 TL!
          saveScoreAndShowLeaderboard(1000000, "Kazandı");
        }
      }, 1500);
      
    } else {
      // WRONG
      if (mDoubleAnswerActive) {
        // Double Answer Joker is active: play wrong sound, highlight, and disable this option, but let them continue!
        playWrongAnswerSound();
        btn.classList.add('incorrect-flash');
        btn.style.pointerEvents = 'none';
        mDoubleAnswerActive = false; // Spent the extra life
        
        const doubleBanner = document.getElementById('m-double-active-banner');
        if (doubleBanner) doubleBanner.classList.add('hidden');
        
        // DO NOT lock input or end game, player can pick another choice
      } else {
        // Normal Wrong Answer: game over
        mLockInput = true;
        clearInterval(mTimerInterval);
        mTimerText.classList.remove('timer-low');
        
        const doubleBanner = document.getElementById('m-double-active-banner');
        if (doubleBanner) doubleBanner.classList.add('hidden');
        
        playWrongAnswerSound();
        btn.classList.add('incorrect-flash');
        mAnswerBtns[mCurrentQuestion.answer].classList.add('correct-flash');
        
        // Wait 1.8 seconds before showing Leaderboard
        setTimeout(() => {
          const dropPrize = calculateDropBackPrize(mCurrentLevel);
          saveScoreAndShowLeaderboard(dropPrize, "Elendi");
        }, 1800);
      }
    }
  });
});

// Cash Out ("Çekil") Button Trigger
mCashoutBtn.addEventListener('click', () => {
  if (!mGameActive || mLockInput) return;
  
  playClickSound();
  mLockInput = true;
  clearInterval(mTimerInterval);
  
  // Clear phone timer if active on cashout
  if (mPhoneTimerInterval) {
    clearInterval(mPhoneTimerInterval);
    mPhoneTimerInterval = null;
    const phoneWrapper = document.getElementById('m-phone-timer-wrapper');
    if (phoneWrapper) phoneWrapper.classList.add('hidden');
  }
  
  // Hide double answer active banner
  const doubleBanner = document.getElementById('m-double-active-banner');
  if (doubleBanner) doubleBanner.classList.add('hidden');
  
  // Walks away with last completed level's money
  const cashOutLevel = mCurrentLevel - 1;
  const wonPrizeValue = cashOutLevel > 0 ? getLevelPrizeNumeric(cashOutLevel) : 0;
  
  saveScoreAndShowLeaderboard(wonPrizeValue, "Çekildi");
});

function getLevelPrizeNumeric(lvl) {
  const numericPrizeMap = {
    0: 0, 1: 100, 2: 300, 3: 500, 4: 1000, 5: 2000, 6: 3000, 7: 5000,
    8: 7500, 9: 15000, 10: 30000, 11: 60000, 12: 125000, 13: 250000,
    14: 500000, 15: 1000000
  };
  return numericPrizeMap[lvl] || 0;
}

// Leaderboard Database Logic (localstorage)
function getLeaderboard() {
  const saved = localStorage.getItem('matematik_games_leaderboard');
  if (saved) {
    try {
      let parsed = JSON.parse(saved);
      // Filter out any mock scores that might have been saved before
      parsed = parsed.filter(item => item.name !== "Prof. Aylin" && item.name !== "Dr. Caner" && item.name !== "Matçı Emre");
      return parsed;
    } catch(e) {}
  }
  return [];
}

function saveScoreAndShowLeaderboard(earnedMoney, statusStr) {
  mGameActive = false;
  
  const formattedDate = new Date().toLocaleDateString('tr-TR');
  const scores = getLeaderboard();
  
  // Add new player record
  const currentRecord = {
    name: settings.username,
    score: earnedMoney,
    date: formattedDate,
    status: statusStr,
    currentPlayer: true // highlight tag
  };
  
  scores.push(currentRecord);
  
  // Sort highscores descending
  scores.sort((a, b) => b.score - a.score);
  
  // Cap at top 8 records
  const topScores = scores.slice(0, 8);
  localStorage.setItem('matematik_games_leaderboard', JSON.stringify(topScores));
  
  // Render Leaderboard overlay HTML
  mGameoverTitle.textContent = statusStr === "Kazandı" ? "🏆 BÜYÜK BAŞARI! 🏆" : (statusStr === "Çekildi" ? "🏳️ Çekildiniz" : "💥 Elendiniz!");
  mGameoverMessage.textContent = `Kazanılan Ödül: ${formatPrizeString(earnedMoney)}`;
  
  mLeaderboardBody.innerHTML = '';
  if (topScores.length === 0) {
    const row = document.createElement('tr');
    row.innerHTML = `<td colspan="3" style="text-align: center; color: var(--text-secondary);">Henüz kaydedilmiş grup skoru yok.</td>`;
    mLeaderboardBody.appendChild(row);
  } else {
    topScores.forEach((rec, idx) => {
      const row = document.createElement('tr');
      if (rec.currentPlayer) {
        row.classList.add('highlight-row');
      }
      row.innerHTML = `
        <td>${idx + 1}</td>
        <td>${rec.name}</td>
        <td>${formatPrizeString(rec.score)} (${rec.status})</td>
      `;
      mLeaderboardBody.appendChild(row);
    });
  }
  
  mGameoverPanel.classList.add('active');
}

function formatPrizeString(val) {
  if (val === 1000000) return "1.000.000 ₺";
  if (val >= 1000) {
    return val.toLocaleString('tr-TR') + " ₺";
  }
  return val + " ₺";
}

// Leaderboard Screen Button bindings
mRestartBtn.addEventListener('click', () => {
  playClickSound();
  mGameoverPanel.classList.remove('active');
  switchScreen('main-menu-screen');
  
  const globalOverlay = document.getElementById('global-name-overlay');
  const globalInput = document.getElementById('global-player-name-input');
  if (globalOverlay && globalInput) {
    globalInput.value = '';
    globalOverlay.classList.add('active');
    globalInput.focus();
  }
});

if (mExitBtn) {
  mExitBtn.addEventListener('click', () => {
    playClickSound();
    mGameoverPanel.classList.remove('active');
    switchScreen('main-menu-screen');
  });
}

// --- SETTINGS PANEL CONTROLS ENGINE ---
const settingsToggle = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const closeSettings = document.getElementById('close-settings');
const saveSettings = document.getElementById('save-settings');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Setting elements
const inputMasterVol = document.getElementById('setting-master-volume');
const valMasterVol = document.getElementById('val-master-volume');
const checkSFX = document.getElementById('setting-sfx-toggle');
const checkMusic = document.getElementById('setting-music-toggle');
const musicTypeGroup = document.getElementById('music-type-group');
const selectMusicType = document.getElementById('setting-music-type');
const inputMusicVol = document.getElementById('setting-music-volume');
const valMusicVol = document.getElementById('val-music-volume');
const inputPartCount = document.getElementById('setting-particle-count');
const valPartCount = document.getElementById('val-particle-count');
const inputPartSpeed = document.getElementById('setting-particle-speed');
const valPartSpeed = document.getElementById('val-particle-speed');
const checkPerf = document.getElementById('setting-perf-mode');
const checkScaling = document.getElementById('setting-scaling-toggle');
const inputUsername = document.getElementById('setting-username');
const selectTheme = document.getElementById('setting-theme');
const selectDifficulty = document.getElementById('setting-difficulty');

// Open/Close Modal
settingsToggle.addEventListener('click', () => {
  playClickSound();
  syncSettingsToUI();
  settingsModal.classList.add('active');
});

closeSettings.addEventListener('click', () => {
  playClickSound();
  settingsModal.classList.remove('active');
});

settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    playClickSound();
    settingsModal.classList.remove('active');
  }
});

// Tab switching
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    playClickSound();
    tabButtons.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    btn.classList.add('active');
    const targetTab = btn.getAttribute('data-tab');
    document.getElementById(targetTab).classList.add('active');
  });
});

function syncSettingsToUI() {
  inputMasterVol.value = settings.masterVolume;
  valMasterVol.textContent = settings.masterVolume + '%';
  
  checkSFX.checked = settings.sfxEnabled;
  checkMusic.checked = settings.musicEnabled;
  
  // Show/Hide music style select
  musicTypeGroup.style.display = settings.musicEnabled ? 'flex' : 'none';
  selectMusicType.value = settings.musicType;

  inputMusicVol.value = settings.musicVolume;
  valMusicVol.textContent = settings.musicVolume + '%';
  
  inputPartCount.value = settings.particleCount;
  valPartCount.textContent = settings.particleCount;
  
  inputPartSpeed.value = settings.particleSpeed;
  valPartSpeed.textContent = getSpeedLabel(settings.particleSpeed);
  
  checkPerf.checked = settings.perfMode;
  if (checkScaling) checkScaling.checked = settings.smartBoardScaling;
  inputUsername.value = settings.username;
  selectTheme.value = settings.theme;
  selectDifficulty.value = settings.difficulty;
}

function getSpeedLabel(val) {
  const speedLabels = {
    1: 'Yavaş',
    2: 'Normal',
    3: 'Hızlı',
    4: 'Çok Hızlı',
    5: 'Işık Hızı'
  };
  return speedLabels[val] || 'Normal';
}

// Dynamic updates while adjusting controls (Live Preview)
inputMasterVol.addEventListener('input', () => {
  valMasterVol.textContent = inputMasterVol.value + '%';
  settings.masterVolume = parseInt(inputMasterVol.value);
  updateMusicVolumeNode();
});

inputMusicVol.addEventListener('input', () => {
  valMusicVol.textContent = inputMusicVol.value + '%';
  settings.musicVolume = parseInt(inputMusicVol.value);
  updateMusicVolumeNode();
});

inputPartCount.addEventListener('input', () => {
  valPartCount.textContent = inputPartCount.value;
  settings.particleCount = parseInt(inputPartCount.value);
  adjustParticleCount();
});

inputPartSpeed.addEventListener('input', () => {
  valPartSpeed.textContent = getSpeedLabel(inputPartSpeed.value);
  settings.particleSpeed = parseInt(inputPartSpeed.value);
  updateParticleSpeeds();
});

selectTheme.addEventListener('change', () => {
  applyTheme(selectTheme.value);
});

function applyTheme(themeName) {
  document.body.classList.remove('theme-orange', 'theme-blue', 'theme-pink');
  document.body.classList.add(`theme-${themeName}`);
  updateCachedThemeAccentRGB();
  particles.forEach(p => {
    p.color = Math.random() > 0.5 ? `rgba(${mCachedThemeAccentRGB}, 0.5)` : 'rgba(255, 0, 127, 0.4)';
  });
}

checkPerf.addEventListener('change', () => {
  settings.perfMode = checkPerf.checked;
  if (settings.perfMode) {
    document.body.classList.add('low-perf');
  } else {
    document.body.classList.remove('low-perf');
  }
});

if (checkScaling) {
  checkScaling.addEventListener('change', () => {
    settings.smartBoardScaling = checkScaling.checked;
    updateScaling();
  });
}


// Show/Hide music type selection on switch toggling
checkMusic.addEventListener('change', () => {
  settings.musicEnabled = checkMusic.checked;
  musicTypeGroup.style.display = settings.musicEnabled ? 'flex' : 'none';
  if (settings.musicEnabled) {
    startAmbientMusic();
  } else {
    stopAmbientMusic();
  }
});

// Dynamic music style changes on select change
selectMusicType.addEventListener('change', () => {
  settings.musicType = selectMusicType.value;
  restartAmbientMusic();
});

// Save Settings Form
saveSettings.addEventListener('click', () => {
  settings.masterVolume = parseInt(inputMasterVol.value);
  settings.sfxEnabled = checkSFX.checked;
  settings.musicEnabled = checkMusic.checked;
  settings.musicType = selectMusicType.value;
  settings.musicVolume = parseInt(inputMusicVol.value);
  settings.particleCount = parseInt(inputPartCount.value);
  settings.particleSpeed = parseInt(inputPartSpeed.value);
  settings.perfMode = checkPerf.checked;
  if (checkScaling) settings.smartBoardScaling = checkScaling.checked;
  settings.username = inputUsername.value.trim() || 'Matçıler';
  settings.theme = selectTheme.value;
  settings.difficulty = selectDifficulty.value;
  
  saveSettingsToStorage();
  
  applyTheme(settings.theme);
  adjustParticleCount();
  updateParticleSpeeds();
  updateScaling();
  
  if (settings.perfMode) {
    document.body.classList.add('low-perf');
  } else {
    document.body.classList.remove('low-perf');
  }
  
  if (settings.musicEnabled) {
    startAmbientMusic();
  } else {
    stopAmbientMusic();
  }
  
  welcomeText.textContent = `Aktif Grup: ${settings.username} | Sayılarla oyna, sudoku çöz ve kendini kanıtla!`;
  
  playClickSound();
  settingsModal.classList.remove('active');
});


// --- INITIALIZATION ---
loadSettings();
applyTheme(settings.theme);
updateScaling();

if (settings.perfMode) {
  document.body.classList.add('low-perf');
}

// Update welcome message based on saved name
if (welcomeText) {
  welcomeText.textContent = `Aktif Grup: ${settings.username} | Çarkı Çevir ve Oyuna Başla!`;
}

// Initialize Global Name Overlay prefill & handler
const globalSaveBtn = document.getElementById('global-save-name-btn');
const globalNameInput = document.getElementById('global-player-name-input');
const globalNameOverlay = document.getElementById('global-name-overlay');

if (globalSaveBtn && globalNameInput && globalNameOverlay) {
  globalNameInput.value = settings.username || "Matçıler";
  
  globalSaveBtn.addEventListener('click', () => {
    const enteredName = globalNameInput.value.trim();
    if (!enteredName) {
      alert("Lütfen bir grup ismi girin!");
      globalNameInput.focus();
      return;
    }
    
    settings.username = enteredName;
    saveSettingsToStorage();
    
    playClickSound();
    globalNameOverlay.classList.remove('active');
    
    if (welcomeText) {
      welcomeText.textContent = `Aktif Grup: ${settings.username} | Çarkı Çevir ve Oyuna Başla!`;
    }
  });
}

// Initialize Wheel button listeners
const wheelSpinBtn = document.getElementById('wheel-spin-btn');
const wheelCenterClick = document.getElementById('wheel-center-click');
const wheelPlayBtn = document.getElementById('wheel-play-btn');

if (wheelSpinBtn) {
  wheelSpinBtn.addEventListener('click', () => {
    playClickSound();
    spinWheel();
  });
}

if (wheelCenterClick) {
  wheelCenterClick.addEventListener('click', () => {
    playClickSound();
    spinWheel();
  });
}

if (wheelPlayBtn) {
  wheelPlayBtn.addEventListener('click', () => {
    if (selectedGame) {
      playClickSound();
      switchScreen(`${selectedGame}-screen`);
    }
  });
}

// Initial setup to lock game cards until wheel is spun
resetWheelState();

resizeCanvas();
adjustParticleCount();
animate();

// Try starting music if active
document.body.addEventListener('click', () => {
  if (settings.musicEnabled) {
    startAmbientMusic();
  }
}, { once: true });


// --- COLLAPSIBLE SIDEBAR DRAWER BINDINGS ---
const millionaireSidebar = document.getElementById('millionaire-sidebar');
const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const mJokerButtons = document.querySelectorAll('.m-joker');

if (sidebarToggleBtn && millionaireSidebar) {
  sidebarToggleBtn.addEventListener('click', () => {
    playClickSound();
    millionaireSidebar.classList.toggle('open');
  });
}

mAnswerBtns.forEach(btn => {
  btn.addEventListener('mouseenter', () => {
    playHoverSound();
  });
});

mJokerButtons.forEach(btn => {
  btn.addEventListener('mouseenter', () => {
    playHoverSound();
  });
});

document.getElementById('joker-fifty').addEventListener('click', () => {
  if (!mGameActive || mLockInput) return;
  if (mUsedJokers.fifty) return;
  
  playClickSound();
  mUsedJokers.fifty = true;
  document.getElementById('joker-fifty').classList.add('used');
  
  // Pick two random wrong answers
  const correctIdx = mCurrentQuestion.answer;
  const wrongIndices = [];
  for (let i = 0; i < 4; i++) {
    if (i !== correctIdx) {
      wrongIndices.push(i);
    }
  }
  
  // Randomly select 2 to remove by shuffling
  for (let i = wrongIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
  }
  
  // Hide and disable the first two
  const toRemove = wrongIndices.slice(0, 2);
  toRemove.forEach(idx => {
    mAnswerBtns[idx].style.opacity = '0';
    mAnswerBtns[idx].style.pointerEvents = 'none';
  });
});

document.getElementById('joker-double').addEventListener('click', () => {
  if (!mGameActive || mLockInput) return;
  if (mCurrentLevel < 10) return;
  if (mUsedJokers.double) return;
  
  playClickSound();
  mUsedJokers.double = true;
  document.getElementById('joker-double').classList.add('used');
  mDoubleAnswerActive = true;
  
  const doubleBanner = document.getElementById('m-double-active-banner');
  if (doubleBanner) doubleBanner.classList.remove('hidden');
});

document.getElementById('joker-phone').addEventListener('click', () => {
  if (!mGameActive || mLockInput) return;
  if (mUsedJokers.phone) return;
  
  playClickSound();
  mUsedJokers.phone = true;
  document.getElementById('joker-phone').classList.add('used');
  
  // Pause main timer
  clearInterval(mTimerInterval);
  
  const phoneWrapper = document.getElementById('m-phone-timer-wrapper');
  const phoneCounter = document.getElementById('m-phone-timer-counter');
  if (phoneWrapper) {
    phoneWrapper.classList.remove('hidden');
  }
  
  mPhoneTimerCount = 30;
  if (phoneCounter) phoneCounter.textContent = mPhoneTimerCount;
  updatePhoneTimerSVG(mPhoneTimerCount);
  
  clearInterval(mPhoneTimerInterval);
  mPhoneTimerInterval = setInterval(() => {
    if (!mGameActive) {
      clearInterval(mPhoneTimerInterval);
      return;
    }
    mPhoneTimerCount--;
    if (phoneCounter) phoneCounter.textContent = mPhoneTimerCount;
    updatePhoneTimerSVG(mPhoneTimerCount);
    
    if (mPhoneTimerCount <= 0) {
      clearInterval(mPhoneTimerInterval);
      mPhoneTimerInterval = null;
      if (phoneWrapper) phoneWrapper.classList.add('hidden');
      alert("⏱️ Sınıfta birine sorma / telefon görüşmesi süresi bitti!");
      
      // Resume main timer
      startQuestionTimer();
    }
  }, 1000);
});

function updatePhoneTimerSVG(count) {
  const circle = document.getElementById('phone-timer-circle');
  if (circle) {
    const perimeter = 2 * Math.PI * 22; // 138.2
    const offset = perimeter - (count / 30) * perimeter;
    circle.style.strokeDashoffset = offset;
  }
}

// Audience Joker oylama modal opening
document.getElementById('joker-audience').addEventListener('click', () => {
  if (!mGameActive || mLockInput) return;
  if (mUsedJokers.audience) return;
  
  playClickSound();
  
  // Reset oylama inputs
  document.getElementById('vote-val-A').textContent = "0";
  document.getElementById('vote-val-B').textContent = "0";
  document.getElementById('vote-val-C').textContent = "0";
  document.getElementById('vote-val-D').textContent = "0";
  
  // Select option A by default
  mActiveVoteOption = "A";
  document.querySelectorAll('.vote-option-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-option') === "A") {
      btn.classList.add('active');
    }
  });
  
  // Open modal overlay
  document.getElementById('m-audience-modal').classList.add('active');
});

// Close Audience Modal
const closeAudienceBtn = document.getElementById('close-audience-modal');
if (closeAudienceBtn) {
  closeAudienceBtn.addEventListener('click', () => {
    playClickSound();
    document.getElementById('m-audience-modal').classList.remove('active');
  });
}

// Option selector buttons in Modal
document.querySelectorAll('.vote-option-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    playClickSound();
    document.querySelectorAll('.vote-option-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mActiveVoteOption = btn.getAttribute('data-option');
  });
});

// Numpad digits click handlers
document.querySelectorAll('.num-btn[data-val]').forEach(btn => {
  btn.addEventListener('click', () => {
    playClickSound();
    const valSpan = document.getElementById('vote-val-' + mActiveVoteOption);
    if (valSpan) {
      const current = valSpan.textContent;
      const digit = btn.getAttribute('data-val');
      if (current === "0") {
        valSpan.textContent = digit;
      } else {
        if (current.length < 3) { // cap at 3 digits
          valSpan.textContent = current + digit;
        }
      }
    }
  });
});

// Numpad clear click handler
const numpadClearBtn = document.getElementById('numpad-clear');
if (numpadClearBtn) {
  numpadClearBtn.addEventListener('click', () => {
    playClickSound();
    const valSpan = document.getElementById('vote-val-' + mActiveVoteOption);
    if (valSpan) {
      valSpan.textContent = "0";
    }
  });
}

// Numpad backspace click handler
const numpadBackBtn = document.getElementById('numpad-back');
if (numpadBackBtn) {
  numpadBackBtn.addEventListener('click', () => {
    playClickSound();
    const valSpan = document.getElementById('vote-val-' + mActiveVoteOption);
    if (valSpan) {
      const current = valSpan.textContent;
      if (current.length <= 1) {
        valSpan.textContent = "0";
      } else {
        valSpan.textContent = current.slice(0, -1);
      }
    }
  });
}

// Save Audience Votes click handler
const saveAudienceVotesBtn = document.getElementById('save-audience-votes');
if (saveAudienceVotesBtn) {
  saveAudienceVotesBtn.addEventListener('click', () => {
    playClickSound();
    
    const A = parseInt(document.getElementById('vote-val-A').textContent) || 0;
    const B = parseInt(document.getElementById('vote-val-B').textContent) || 0;
    const C = parseInt(document.getElementById('vote-val-C').textContent) || 0;
    const D = parseInt(document.getElementById('vote-val-D').textContent) || 0;
    
    const total = A + B + C + D;
    if (total === 0) {
      alert("Lütfen en az bir şık için sınıf oyu girin!");
      return;
    }
    
    const pctA = Math.round((A / total) * 100);
    const pctB = Math.round((B / total) * 100);
    const pctC = Math.round((C / total) * 100);
    const pctD = Math.round((D / total) * 100);
    
    // Display results above the question box
    document.getElementById('m-audience-results-vals').textContent = `A: %${pctA} | B: %${pctB} | C: %${pctC} | D: %${pctD}`;
    document.getElementById('m-audience-results').classList.remove('hidden');
    
    // Mark joker as used and close modal
    mUsedJokers.audience = true;
    document.getElementById('joker-audience').classList.add('used');
    document.getElementById('m-audience-modal').classList.remove('active');
  });
}

// ==========================================
// ==========================================
// --- GAME 2: SUDOKU IMPARATORLUGU ENGINE ---
// ==========================================
let sScore = 0;
let sTimerCount = 60;
let sTimerInterval = null;
let sGameActive = false;
let sBoardSize = 9;
let sLevel = 1;
let sSelectedCellIndex = null;
let sCells = []; 
let sCages = []; 
let sGroupName = "Matçılar";

const sScoreDisplay = document.getElementById('s-score-display');
const sTimerDisplay = document.getElementById('s-timer-display');
const sLevelDisplay = document.getElementById('s-level-display');
const sGridContainer = document.getElementById('s-grid-container');
const sNumpad = document.getElementById('s-numpad');
const sCheckBtn = document.getElementById('s-check-btn');
const sClearBtn = document.getElementById('s-clear-btn');
const sIntroPanel = document.getElementById('s-intro-panel');
const sPlayerNameInput = document.getElementById('s-player-name-input');
const sStartBtn = document.getElementById('s-start-btn');
const sGameoverPanel = document.getElementById('s-gameover-panel');
const sGameoverMessage = document.getElementById('s-gameover-message');
const sLeaderboardBody = document.getElementById('s-leaderboard-body');
const sRestartBtn = document.getElementById('s-restart-btn');
const sCageInfo = document.getElementById('s-cage-info');

// Solve matrix seeds
const SUDOKU_9X9_SEED = [
  [5,3,4,6,7,8,9,1,2],
  [6,7,2,1,9,5,3,4,8],
  [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],
  [4,2,6,8,5,3,7,9,1],
  [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],
  [2,8,7,4,1,9,6,3,5],
  [3,4,5,2,8,6,1,7,9]
];

function randomizeSudokuBoard(seed, size) {
  let board = seed.map(row => [...row]);
  
  if (size === 9) {
    // Permute numbers 1-9
    let mapping = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = mapping.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mapping[i], mapping[j]] = [mapping[j], mapping[i]];
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        board[r][c] = mapping[board[r][c] - 1];
      }
    }
    
    // Swap rows within blocks
    for (let block = 0; block < 3; block++) {
      let rows = [0, 1, 2].map(x => block * 3 + x);
      for (let i = 2; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
      let temp = [board[rows[0]], board[rows[1]], board[rows[2]]];
      board[block * 3] = temp[0];
      board[block * 3 + 1] = temp[1];
      board[block * 3 + 2] = temp[2];
    }
    
    // Swap columns within blocks
    for (let block = 0; block < 3; block++) {
      let cols = [0, 1, 2].map(x => block * 3 + x);
      for (let i = 2; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cols[i], cols[j]] = [cols[j], cols[i]];
      }
      for (let r = 0; r < 9; r++) {
        let val0 = board[r][cols[0]];
        let val1 = board[r][cols[1]];
        let val2 = board[r][cols[2]];
        board[r][block * 3] = val0;
        board[r][block * 3 + 1] = val1;
        board[r][block * 3 + 2] = val2;
      }
    }
  } else if (size === 4) {
    // Permute 1-4
    let mapping = [1, 2, 3, 4];
    for (let i = mapping.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mapping[i], mapping[j]] = [mapping[j], mapping[i]];
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        board[r][c] = mapping[board[r][c] - 1];
      }
    }
    
    // Swap rows within blocks
    if (Math.random() > 0.5) {
      [board[0], board[1]] = [board[1], board[0]];
    }
    if (Math.random() > 0.5) {
      [board[2], board[3]] = [board[3], board[2]];
    }
  } else if (size === 2) {
    if (Math.random() > 0.5) {
      [board[0], board[1]] = [board[1], board[0]];
    }
    if (Math.random() > 0.5) {
      for (let r = 0; r < 2; r++) {
        [board[r][0], board[r][1]] = [board[r][1], board[r][0]];
      }
    }
  }
  return board;
}

function generateCages(solved, size, level) {
  let cages = [];
  let visited = Array(size).fill(0).map(() => Array(size).fill(false));
  let cageIdCounter = 1;

  if (level === 1) {
    return [];
  }

  function getUnvisitedNeighbors(r, c) {
    let neighbors = [];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited[nr][nc]) {
        neighbors.push({ r: nr, c: nc });
      }
    }
    return neighbors;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (visited[r][c]) continue;

      let maxCageSize = 2;
      if (level === 5) {
        maxCageSize = Math.random() > 0.5 ? 3 : 2;
      } else if (level === 2 || level === 3) {
        maxCageSize = Math.random() > 0.7 ? 3 : 2;
      }
      if (level === 4) maxCageSize = 2;

      let cageCells = [{ r, c }];
      visited[r][c] = true;

      while (cageCells.length < maxCageSize) {
        let candidates = [];
        for (let cell of cageCells) {
          let nbs = getUnvisitedNeighbors(cell.r, cell.c);
          for (let nb of nbs) {
            if (!candidates.some(cand => cand.r === nb.r && cand.c === nb.c)) {
              candidates.push(nb);
            }
          }
        }
        if (candidates.length === 0) break;
        let chosen = candidates[Math.floor(Math.random() * candidates.length)];
        cageCells.push(chosen);
        visited[chosen.r][chosen.c] = true;
      }

      let op = '+';
      if (level === 2) {
        op = Math.random() > 0.5 && cageCells.length === 2 ? '-' : '+';
      } else if (level === 3) {
        op = Math.random() > 0.5 && cageCells.length === 2 ? '/' : 'x';
      } else if (level === 4) {
        op = cageCells.length === 2 ? '^' : '+';
      } else if (level === 5) {
        if (cageCells.length === 2) {
          let ops = ['+', '-', 'x', '/', '^'];
          op = ops[Math.floor(Math.random() * ops.length)];
        } else {
          op = Math.random() > 0.5 ? 'x' : '+';
        }
      }

      let target = 0;
      let values = cageCells.map(cell => solved[cell.r][cell.c]);

      if (op === '+') {
        target = values.reduce((sum, v) => sum + v, 0);
      } else if (op === '-') {
        target = Math.abs(values[0] - values[1]);
      } else if (op === 'x') {
        target = values.reduce((prod, v) => prod * v, 1);
      } else if (op === '/') {
        let maxVal = Math.max(values[0], values[1]);
        let minVal = Math.min(values[0], values[1]);
        if (minVal !== 0 && maxVal % minVal === 0) {
          target = maxVal / minVal;
        } else {
          op = '+';
          target = values[0] + values[1];
        }
      } else if (op === '^') {
        let base = values[0];
        let exp = values[1];
        let powerVal = Math.pow(base, exp);
        if (powerVal <= 1000 && Number.isInteger(powerVal)) {
          target = powerVal;
        } else {
          op = '+';
          target = base + exp;
        }
      }

      cages.push({
        id: cageIdCounter++,
        cells: cageCells,
        op: op,
        target: target
      });
    }
  }
  return cages;
}

function showEnergiesIntroPanel() {
  sGameActive = false;
  clearInterval(sTimerInterval);
  if (sIntroPanel) sIntroPanel.classList.add('active');
  if (sGameoverPanel) sGameoverPanel.classList.remove('active');
  if (sPlayerNameInput) sPlayerNameInput.value = settings.username || "Matçılar";
}

if (sStartBtn) {
  sStartBtn.addEventListener('click', () => {
    const enteredName = sPlayerNameInput.value.trim();
    if (enteredName) {
      settings.username = enteredName;
      saveSettingsToStorage();
    }
    sBoardSize = parseInt(document.getElementById('s-size-select').value);
    sLevel = parseInt(document.getElementById('s-level-select').value);
    playClickSound();
    if (sIntroPanel) sIntroPanel.classList.remove('active');
    startSudokuGame();
  });
}

function startSudokuGame() {
  sScore = 0;
  sTimerCount = 60;
  sGameActive = true;
  sSelectedCellIndex = null;
  sGroupName = settings.username || "Matçılar";
  
  if (sScoreDisplay) sScoreDisplay.textContent = sScore;
  if (sTimerDisplay) sTimerDisplay.textContent = sTimerCount;
  if (sLevelDisplay) sLevelDisplay.textContent = sLevel;
  
  generateAndRenderSudoku();
  startSudokuTimer();
}

function startSudokuTimer() {
  clearInterval(sTimerInterval);
  sTimerInterval = setInterval(() => {
    if (!sGameActive) return;
    sTimerCount--;
    if (sTimerDisplay) sTimerDisplay.textContent = sTimerCount;
    
    if (sTimerCount <= 0) {
      clearInterval(sTimerInterval);
      endSudokuGame(true);
    }
  }, 1000);
}

function endSudokuGame(showLeaderboard) {
  sGameActive = false;
  clearInterval(sTimerInterval);
  if (showLeaderboard) {
    saveSudokuScoreAndShowLeaderboard();
  }
}

function generateAndRenderSudoku() {
  let solved = [];
  if (sBoardSize === 2) {
    const val = Math.random() > 0.5 ? 1 : 2;
    const opp = val === 1 ? 2 : 1;
    solved = [[val, opp], [opp, val]];
  } else if (sBoardSize === 4) {
    solved = randomizeSudokuBoard([
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 3, 4, 1],
      [4, 1, 2, 3]
    ], 4);
  } else {
    solved = randomizeSudokuBoard(SUDOKU_9X9_SEED, 9);
  }
  
  sCells = [];
  const cellsToRemove = sBoardSize === 2 ? 2 : (sBoardSize === 4 ? 8 : 40);
  
  let puzzle = solved.map(row => row.map(v => ({ val: v, readonly: true })));
  let removed = 0;
  while (removed < cellsToRemove) {
    const r = Math.floor(Math.random() * sBoardSize);
    const c = Math.floor(Math.random() * sBoardSize);
    if (puzzle[r][c].readonly) {
      puzzle[r][c].val = 0;
      puzzle[r][c].readonly = false;
      removed++;
    }
  }
  
  sCages = generateCages(solved, sBoardSize, sLevel);
  
  for (let r = 0; r < sBoardSize; r++) {
    for (let c = 0; c < sBoardSize; c++) {
      const idx = r * sBoardSize + c;
      const cellObj = {
        r, c, idx,
        val: puzzle[r][c].val,
        correctVal: solved[r][c],
        readonly: puzzle[r][c].readonly,
        cageId: null
      };
      
      const cage = sCages.find(cg => cg.cells.some(cell => cell.r === r && cell.c === c));
      if (cage) cellObj.cageId = cage.id;
      
      sCells.push(cellObj);
    }
  }
  
  if (sGridContainer) {
    sGridContainer.innerHTML = '';
    sGridContainer.className = `sudoku-grid size-${sBoardSize}`;
    
    sCells.forEach(cell => {
      const div = document.createElement('div');
      div.className = 'sudoku-cell';
      if (cell.readonly) {
        div.classList.add('readonly');
        div.textContent = cell.val;
      } else {
        if (cell.val > 0) div.textContent = cell.val;
      }
      
      const cage = sCages.find(cg => cg.id === cell.cageId);
      if (cage && cage.cells[0].r === cell.r && cage.cells[0].c === cell.c && cage.target !== '') {
        const lbl = document.createElement('span');
        lbl.className = 'sudoku-cage-label';
        lbl.textContent = cage.target + (cage.op === '^' ? '^' : cage.op);
        div.appendChild(lbl);
      }
      
      // Dynamic dashed outline for cages and background colors
      if (sLevel >= 2 && cell.cageId !== null) {
        const cageHue = (cell.cageId * 50) % 360;
        div.style.backgroundColor = `hsla(${cageHue}, 50%, 10%, 0.25)`;
        div.style.outline = '1px dashed rgba(255, 222, 23, 0.25)';
        div.style.outlineOffset = '-3px';
      }
      
      div.addEventListener('click', () => {
        if (cell.readonly || !sGameActive) return;
        selectSudokuCell(cell.idx);
      });
      
      cell.element = div;
      sGridContainer.appendChild(div);
    });
  }
  
  if (sNumpad) {
    sNumpad.innerHTML = '';
    for (let i = 1; i <= sBoardSize; i++) {
      const btn = document.createElement('button');
      btn.className = 's-num-btn';
      btn.textContent = i;
      btn.addEventListener('click', () => enterNumber(i));
      sNumpad.appendChild(btn);
    }
    
    const clrBtn = document.createElement('button');
    clrBtn.className = 's-num-btn';
    clrBtn.style.gridColumn = `span 2`;
    clrBtn.textContent = 'TEMİZLE';
    clrBtn.addEventListener('click', () => enterNumber(0));
    sNumpad.appendChild(clrBtn);
  }
  
  selectSudokuCell(null);
}

function selectSudokuCell(idx) {
  sSelectedCellIndex = idx;
  sCells.forEach(cell => {
    if (cell.element) {
      cell.element.classList.remove('selected');
    }
  });
  if (idx !== null && sCells[idx] && sCells[idx].element) {
    sCells[idx].element.classList.add('selected');
  }
  updateCageInfo();
}

function updateCageInfo() {
  if (!sCageInfo) return;
  if (sSelectedCellIndex === null) {
    sCageInfo.textContent = "Hücre seçin...";
    return;
  }
  const cell = sCells[sSelectedCellIndex];
  const cage = sCages.find(cg => cg.id === cell.cageId);
  if (cage && cage.target !== '') {
    let opText = "";
    if (cage.op === '+') opText = "Toplam";
    else if (cage.op === '-') opText = "Fark";
    else if (cage.op === 'x') opText = "Çarpım";
    else if (cage.op === '/') opText = "Bölüm";
    else if (cage.op === '^') opText = "Üs/Kuvvet";
    sCageInfo.textContent = `Seçili Kafes: ${opText} Sonucu = ${cage.target}`;
  } else {
    sCageInfo.textContent = "Matematik kafesi yok.";
  }
}

function enterNumber(num) {
  if (sSelectedCellIndex === null || !sGameActive) return;
  const cell = sCells[sSelectedCellIndex];
  if (cell.readonly) return;
  
  playClickSound();
  cell.val = num;
  
  if (cell.element) {
    const lbl = cell.element.querySelector('.sudoku-cage-label');
    cell.element.innerHTML = '';
    if (lbl) cell.element.appendChild(lbl);
    if (num > 0) {
      const txt = document.createTextNode(num);
      cell.element.appendChild(txt);
    }
  }
}

if (sCheckBtn) {
  sCheckBtn.addEventListener('click', () => {
    if (!sGameActive) return;
    playClickSound();
    checkSudokuSolution();
  });
}

if (sClearBtn) {
  sClearBtn.addEventListener('click', () => {
    if (!sGameActive) return;
    playClickSound();
    sCells.forEach(cell => {
      if (!cell.readonly) {
        cell.val = 0;
        if (cell.element) {
          const lbl = cell.element.querySelector('.sudoku-cage-label');
          cell.element.innerHTML = '';
          if (lbl) cell.element.appendChild(lbl);
        }
      }
    });
  });
}

function checkSudokuSolution() {
  let isValid = true;
  
  for (let r = 0; r < sBoardSize; r++) {
    let seen = new Set();
    for (let c = 0; c < sBoardSize; c++) {
      const val = sCells[r * sBoardSize + c].val;
      if (val === 0 || seen.has(val) || val > sBoardSize) isValid = false;
      seen.add(val);
    }
  }
  
  for (let c = 0; c < sBoardSize; c++) {
    let seen = new Set();
    for (let r = 0; r < sBoardSize; r++) {
      const val = sCells[r * sBoardSize + c].val;
      if (val === 0 || seen.has(val) || val > sBoardSize) isValid = false;
      seen.add(val);
    }
  }
  
  const blockSize = Math.sqrt(sBoardSize);
  if (Number.isInteger(blockSize)) {
    for (let br = 0; br < sBoardSize; br += blockSize) {
      for (let bc = 0; bc < sBoardSize; bc += blockSize) {
        let seen = new Set();
        for (let r = 0; r < blockSize; r++) {
          for (let c = 0; c < blockSize; c++) {
            const val = sCells[(br + r) * sBoardSize + (bc + c)].val;
            if (val === 0 || seen.has(val) || val > sBoardSize) isValid = false;
            seen.add(val);
          }
        }
      }
    }
  }
  
  if (isValid && sLevel >= 2) {
    sCages.forEach(cage => {
      const vals = cage.cells.map(cell => sCells[cell.r * sBoardSize + cell.c].val);
      if (vals.some(v => v === 0)) {
        isValid = false;
        return;
      }
      
      if (cage.op === '+') {
        const sum = vals.reduce((s, v) => s + v, 0);
        if (sum !== cage.target) isValid = false;
      } else if (cage.op === '-') {
        const diff = Math.abs(vals[0] - vals[1]);
        if (diff !== cage.target) isValid = false;
      } else if (cage.op === 'x') {
        const prod = vals.reduce((p, v) => p * v, 1);
        if (prod !== cage.target) isValid = false;
      } else if (cage.op === '/') {
        const maxVal = Math.max(vals[0], vals[1]);
        const minVal = Math.min(vals[0], vals[1]);
        if (minVal === 0 || maxVal / minVal !== cage.target) isValid = false;
      } else if (cage.op === '^') {
        const val = Math.pow(vals[0], vals[1]);
        if (val !== cage.target) isValid = false;
      }
    });
  }
  
  if (isValid) {
    let points = sBoardSize === 2 ? 50 : (sBoardSize === 4 ? 150 : 500);
    const levelMultipliers = { 1: 1.0, 2: 1.5, 3: 1.5, 4: 2.0, 5: 2.5 };
    points = Math.round(points * (levelMultipliers[sLevel] || 1.0));
    sScore += points;
    if (sScoreDisplay) sScoreDisplay.textContent = sScore;
    
    sTimerCount += 15;
    if (sTimerCount > 99) sTimerCount = 99;
    
    sCells.forEach(cell => {
      if (cell.element) {
        cell.element.classList.add('correct-flash');
      }
    });
    
    setTimeout(() => {
      generateAndRenderSudoku();
    }, 1000);
  } else {
    sCells.forEach(cell => {
      if (cell.element && !cell.readonly) {
        cell.element.classList.add('incorrect-flash');
      }
    });
    sScore = Math.max(0, sScore - 100);
    if (sScoreDisplay) sScoreDisplay.textContent = sScore;
    
    setTimeout(() => {
      sCells.forEach(cell => {
        if (cell.element) cell.element.classList.remove('incorrect-flash');
      });
    }, 1000);
  }
}

function getSudokuLeaderboard() {
  const saved = localStorage.getItem('matematik_energies_leaderboard');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }
  return [
    { rank: 1, name: "Cahit Arf", size: "9x9", level: "Normal", score: 1500 },
    { rank: 2, name: "Ali Kuşçu", size: "9x9", level: "Mix", score: 1200 },
    { rank: 3, name: "Kerem Hoca", size: "4x4", level: "Toplama", score: 450 }
  ];
}

function saveSudokuScoreAndShowLeaderboard() {
  let list = getSudokuLeaderboard();
  let sizeText = `${sBoardSize}x${sBoardSize}`;
  let levelText = "";
  if (sLevel === 1) levelText = "Normal";
  else if (sLevel === 2) levelText = "Top/Çık";
  else if (sLevel === 3) levelText = "Çar/Böl";
  else if (sLevel === 4) levelText = "Üslü";
  else levelText = "Karışık";
  
  list.push({ rank: 99, name: sGroupName, size: sizeText, level: levelText, score: sScore });
  list.sort((a,b) => b.score - a.score);
  list = list.map((item, index) => ({ ...item, rank: index + 1 })).slice(0, 8);
  
  localStorage.setItem('matematik_energies_leaderboard', JSON.stringify(list));
  
  if (sGameoverMessage) sGameoverMessage.textContent = `Grup: ${sGroupName} | Boyut: ${sizeText} | Mod: ${levelText} | Kazanılan Toplam Skor: ${sScore} Puan`;
  if (sGameoverPanel) sGameoverPanel.classList.add('active');
  
  renderSudokuLeaderboardTable(list);
}

function renderSudokuLeaderboardTable(list) {
  if (!sLeaderboardBody) return;
  sLeaderboardBody.innerHTML = '';
  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.rank}</td>
      <td>${item.name}</td>
      <td>${item.size}</td>
      <td>${item.level}</td>
      <td style="color: var(--neon-blue); font-weight: bold;">${item.score}</td>
    `;
    sLeaderboardBody.appendChild(tr);
  });
}

if (sRestartBtn) {
  sRestartBtn.addEventListener('click', () => {
    playClickSound();
    if (sGameoverPanel) sGameoverPanel.classList.remove('active');
    if (sIntroPanel) sIntroPanel.classList.add('active');
  });
}

function endEnergiesGame(dummy) {
  sGameActive = false;
  clearInterval(sTimerInterval);
}


// ==========================================
// --- GAME 3: 3D GÖR 3D ÇİZ GAME ENGINE ---
// ==========================================
let vScore = 0;
let vTimerCount = 60;
let vTimerInterval = null;
let vGameActive = false;
let vLevel = 1;
let vGridSize = 3; 
let vTargetGrid = []; 
let vUserGrid = []; 
let vGroupName = "Matçılar";
let vOrbitAngle = 45;
let vOrbitPitch = -30;
let vShapesDrawnCount = 0;

const vScoreDisplay = document.getElementById('v-score-display');
const vTimerDisplay = document.getElementById('v-timer-display');
const vGroupDisplay = document.getElementById('v-group-display');
const vCheckBtn = document.getElementById('v-check-btn');
const vClearBtn = document.getElementById('v-clear-btn');
const vFloorGrid = document.getElementById('voxel-floor-grid');
const vViewport = document.getElementById('voxel-viewport-element');
const vSpace = document.getElementById('voxel-space-element');
const vIntroPanel = document.getElementById('v-intro-panel');
const vPlayerNameInput = document.getElementById('v-player-name-input');
const vStartBtn = document.getElementById('v-start-btn');
const vGameoverPanel = document.getElementById('v-gameover-panel');
const vGameoverMessage = document.getElementById('v-gameover-message');
const vLeaderboardBody = document.getElementById('v-leaderboard-body');
const vRestartBtn = document.getElementById('v-restart-btn');

function showElementsIntroPanel() {
  vGameActive = false;
  clearInterval(vTimerInterval);
  if (vIntroPanel) vIntroPanel.classList.add('active');
  if (vGameoverPanel) vGameoverPanel.classList.remove('active');
  if (vPlayerNameInput) vPlayerNameInput.value = settings.username || "Matçılar";
}

if (vStartBtn) {
  vStartBtn.addEventListener('click', () => {
    const enteredName = vPlayerNameInput.value.trim();
    if (enteredName) {
      settings.username = enteredName;
      saveSettingsToStorage();
    }
    vLevel = parseInt(document.getElementById('v-level-select').value);
    vGridSize = vLevel === 3 ? 4 : 3;
    
    playClickSound();
    if (vIntroPanel) vIntroPanel.classList.remove('active');
    startVoxelGame();
  });
}

function startVoxelGame() {
  vScore = 0;
  vTimerCount = 60;
  vGameActive = true;
  vOrbitAngle = 45;
  vOrbitPitch = -30;
  vShapesDrawnCount = 0;
  vGroupName = settings.username || "Matçılar";
  
  if (vScoreDisplay) vScoreDisplay.textContent = vScore;
  if (vTimerDisplay) vTimerDisplay.textContent = vTimerCount;
  if (vGroupDisplay) vGroupDisplay.textContent = vGroupName;
  
  setupVoxelControls();
  generateAndRenderVoxelTarget();
  startVoxelTimer();
}

function startVoxelTimer() {
  clearInterval(vTimerInterval);
  vTimerInterval = setInterval(() => {
    if (!vGameActive) return;
    vTimerCount--;
    if (vTimerDisplay) vTimerDisplay.textContent = vTimerCount;
    
    if (vTimerCount <= 0) {
      clearInterval(vTimerInterval);
      endVoxelGame(true);
    }
  }, 1000);
}

function endVoxelGame(showLeaderboard) {
  vGameActive = false;
  clearInterval(vTimerInterval);
  if (showLeaderboard) {
    saveVoxelScoreAndShowLeaderboard();
  }
}

function generateAndRenderVoxelTarget() {
  vTargetGrid = generateVoxelTarget(vGridSize);
  vUserGrid = Array(vGridSize).fill(0).map(() => Array(vGridSize).fill(0));
  
  renderProjections(vTargetGrid, vGridSize, vLevel);
  renderUserCubes();
  renderVoxelDispenserGrid();
  updateOrbitTransform();
}

function generateVoxelTarget(size) {
  let grid = Array(size).fill(0).map(() => Array(size).fill(0));
  const numBlocks = size === 3 ? (Math.floor(Math.random() * 5) + 4) : (Math.floor(Math.random() * 7) + 6);
  let placed = 0;
  while (placed < numBlocks) {
    const r = Math.floor(Math.random() * size);
    const c = Math.floor(Math.random() * size);
    if (grid[r][c] < 3) {
      grid[r][c]++;
      placed++;
    }
  }
  return grid;
}

function renderVoxelDispenserGrid() {
  if (!vFloorGrid) return;
  vFloorGrid.innerHTML = '';
  vFloorGrid.style.gridTemplateColumns = `repeat(${vGridSize}, 1fr)`;
  vFloorGrid.style.maxWidth = `${vGridSize * 60}px`;
  
  for (let r = 0; r < vGridSize; r++) {
    for (let c = 0; c < vGridSize; c++) {
      const btn = document.createElement('button');
      btn.style.width = '45px';
      btn.style.height = '45px';
      btn.style.padding = '0';
      btn.style.borderRadius = '8px';
      btn.style.background = 'rgba(255,255,255,0.03)';
      btn.style.border = '1px solid rgba(255, 255, 255, 0.1)';
      btn.style.cursor = 'pointer';
      btn.style.fontFamily = 'var(--font-title)';
      btn.style.fontSize = '0.9rem';
      btn.style.fontWeight = 'bold';
      btn.style.color = '#fff';
      
      btn.textContent = vUserGrid[r][c] || '0';
      
      btn.addEventListener('mouseenter', () => playHoverSound());
      btn.addEventListener('click', () => {
        if (!vGameActive) return;
        playClickSound();
        vUserGrid[r][c] = (vUserGrid[r][c] + 1) % 4;
        btn.textContent = vUserGrid[r][c] || '0';
        if (vUserGrid[r][c] > 0) {
          btn.style.borderColor = 'var(--theme-accent)';
          btn.style.boxShadow = '0 0 8px rgba(var(--theme-accent-rgb), 0.2)';
        } else {
          btn.style.borderColor = 'rgba(255, 255, 255, 0.1)';
          btn.style.boxShadow = 'none';
        }
        renderUserCubes();
      });
      
      vFloorGrid.appendChild(btn);
    }
  }
}

function renderUserCubes() {
  if (!vSpace) return;
  vSpace.innerHTML = '';
  
  const floor = document.createElement('div');
  floor.className = `voxel-floor-grid-plane size-${vGridSize}`;
  for (let i = 0; i < vGridSize * vGridSize; i++) {
    const floorCell = document.createElement('div');
    floorCell.className = 'voxel-floor-cell-plane';
    floor.appendChild(floorCell);
  }
  vSpace.appendChild(floor);
  
  const halfGrid = (vGridSize - 1) / 2;
  const cubeWidth = 40;

  // Add directional billboard labels in 3D
  const directions = [
    { text: 'ÖN (Front)', x: 0, z: (halfGrid + 0.95) * cubeWidth, rotY: 0 },
    { text: 'ARKA (Back)', x: 0, z: -(halfGrid + 0.95) * cubeWidth, rotY: 180 },
    { text: 'SOL (Left)', x: -(halfGrid + 0.95) * cubeWidth, z: 0, rotY: -90 },
    { text: 'SAĞ (Right)', x: (halfGrid + 0.95) * cubeWidth, z: 0, rotY: 90 }
  ];
  directions.forEach(d => {
    const lbl = document.createElement('div');
    lbl.className = 'voxel-dir-label';
    lbl.textContent = d.text;
    lbl.style.transform = `translate3d(${d.x}px, -6px, ${d.z}px) rotateY(${d.rotY}deg)`;
    vSpace.appendChild(lbl);
  });
  
  for (let r = 0; r < vGridSize; r++) {
    for (let c = 0; c < vGridSize; c++) {
      const h = vUserGrid[r][c];
      for (let y = 0; y < h; y++) {
        const cube = document.createElement('div');
        cube.className = 'cube';
        
        let xPos = (c - halfGrid) * cubeWidth;
        let zPos = (r - halfGrid) * cubeWidth;
        let yPos = y * cubeWidth;
        
        cube.style.transform = `translate3d(${xPos}px, ${-yPos}px, ${zPos}px)`;
        
        const faces = ['front', 'back', 'left', 'right', 'top', 'bottom'];
        faces.forEach(f => {
          const face = document.createElement('div');
          face.className = `cube-face ${f}`;
          cube.appendChild(face);
        });
        
        vSpace.appendChild(cube);
      }
    }
  }
}

function updateOrbitTransform() {
  if (vSpace) {
    vSpace.style.transform = `rotateX(${vOrbitPitch}deg) rotateY(${vOrbitAngle}deg)`;
  }
}

function setupVoxelControls() {
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  
  if (vViewport) {
    vViewport.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    
    window.addEventListener('mousemove', (e) => {
      if (!isDragging || !vGameActive) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      
      vOrbitAngle += dx * 0.7;
      vOrbitPitch = Math.max(-80, Math.min(10, vOrbitPitch - dy * 0.7));
      
      prevX = e.clientX;
      prevY = e.clientY;
      updateOrbitTransform();
    });
    
    window.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }
  
  const rotBtns = document.querySelectorAll('.view-rotate-btn');
  rotBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      playClickSound();
      const angle = btn.getAttribute('data-angle');
      const pitch = btn.getAttribute('data-pitch');
      
      if (angle) vOrbitAngle += parseInt(angle);
      if (pitch) vOrbitPitch = Math.max(-80, Math.min(10, vOrbitPitch + parseInt(pitch)));
      
      updateOrbitTransform();
    });
  });
}

if (vCheckBtn) {
  vCheckBtn.addEventListener('click', () => {
    if (!vGameActive) return;
    playClickSound();
    checkVoxelSolution();
  });
}

if (vClearBtn) {
  vClearBtn.addEventListener('click', () => {
    if (!vGameActive) return;
    playClickSound();
    vUserGrid = Array(vGridSize).fill(0).map(() => Array(vGridSize).fill(0));
    renderUserCubes();
    renderVoxelDispenserGrid();
  });
}

function checkVoxelSolution() {
  let correct = true;

  if (vLevel === 1) {
    for (let r = 0; r < vGridSize; r++) {
      for (let c = 0; c < vGridSize; c++) {
        if (vUserGrid[r][c] !== vTargetGrid[r][c]) {
          correct = false;
          break;
        }
      }
    }
  } else {
    let tarColMax = Array(vGridSize).fill(0);
    let tarRowMax = Array(vGridSize).fill(0);
    let usrColMax = Array(vGridSize).fill(0);
    let usrRowMax = Array(vGridSize).fill(0);

    for (let c = 0; c < vGridSize; c++) {
      for (let r = 0; r < vGridSize; r++) {
        if (vTargetGrid[r][c] > tarColMax[c]) tarColMax[c] = vTargetGrid[r][c];
        if (vUserGrid[r][c] > usrColMax[c]) usrColMax[c] = vUserGrid[r][c];
      }
    }

    for (let r = 0; r < vGridSize; r++) {
      for (let c = 0; c < vGridSize; c++) {
        if (vTargetGrid[r][c] > tarRowMax[r]) tarRowMax[r] = vTargetGrid[r][c];
        if (vUserGrid[r][c] > usrRowMax[r]) usrRowMax[r] = vUserGrid[r][c];
      }
    }

    for (let c = 0; c < vGridSize; c++) {
      if (tarColMax[c] !== usrColMax[c]) correct = false;
    }

    for (let r = 0; r < vGridSize; r++) {
      if (tarRowMax[r] !== usrRowMax[r]) correct = false;
    }

    for (let r = 0; r < vGridSize; r++) {
      for (let c = 0; c < vGridSize; c++) {
        const tarHas = vTargetGrid[r][c] > 0;
        const usrHas = vUserGrid[r][c] > 0;
        if (tarHas !== usrHas) correct = false;
      }
    }
  }
  
  if (correct) {
    vShapesDrawnCount++;
    const diffMultipliers = { 1: 1.0, 2: 1.5, 3: 2.5 };
    const points = Math.round(100 * (diffMultipliers[vLevel] || 1.0));
    vScore += points;
    if (vScoreDisplay) vScoreDisplay.textContent = vScore;
    
    vTimerCount += 12;
    if (vTimerCount > 99) vTimerCount = 99;
    
    if (vViewport) {
      vViewport.style.borderColor = '#00ff88';
      vViewport.style.boxShadow = 'inset 0 0 20px rgba(0, 255, 136, 0.4), 0 0 25px rgba(0, 255, 136, 0.3)';
    }
    
    setTimeout(() => {
      if (vViewport) {
        vViewport.style.borderColor = '';
        vViewport.style.boxShadow = '';
      }
      generateAndRenderVoxelTarget();
    }, 1000);
  } else {
    vScore = Math.max(0, vScore - 50);
    if (vScoreDisplay) vScoreDisplay.textContent = vScore;
    
    if (vViewport) {
      vViewport.style.borderColor = '#ff0055';
      vViewport.style.boxShadow = 'inset 0 0 20px rgba(255, 0, 85, 0.4), 0 0 25px rgba(255, 0, 85, 0.3)';
    }
    
    setTimeout(() => {
      if (vViewport) {
        vViewport.style.borderColor = '';
        vViewport.style.boxShadow = '';
      }
    }, 1000);
  }
}

function renderProjections(targetGrid, size, level) {
  const views = ['front', 'top', 'right', 'left', 'back', 'bottom'];
  views.forEach(v => {
    const el = document.getElementById(`proj-${v}`);
    if (el) {
      el.innerHTML = '';
      el.className = `proj-grid size-${size}`;
    }
  });

  let maxColHeights = Array(size).fill(0);
  let maxRowHeights = Array(size).fill(0);
  
  for (let c = 0; c < size; c++) {
    let maxH = 0;
    for (let r = 0; r < size; r++) {
      if (targetGrid[r][c] > maxH) maxH = targetGrid[r][c];
    }
    maxColHeights[c] = maxH;
  }
  
  for (let r = 0; r < size; r++) {
    let maxH = 0;
    for (let c = 0; c < size; c++) {
      if (targetGrid[r][c] > maxH) maxH = targetGrid[r][c];
    }
    maxRowHeights[r] = maxH;
  }
  
  populateProjGrid('proj-front', size, (c, r) => {
    let heightLevel = size - r;
    return maxColHeights[c] >= heightLevel;
  });
  
  populateProjGrid('proj-top', size, (c, r) => {
    return targetGrid[r][c] > 0;
  });
  
  populateProjGrid('proj-right', size, (c, r) => {
    let heightLevel = size - r;
    return maxRowHeights[c] >= heightLevel;
  });

  const extraBoxes = document.querySelectorAll('.proj-extra');
  const target3DWrapper = document.getElementById('target-3d-model-wrapper');

  if (level === 1) {
    extraBoxes.forEach(box => box.style.display = 'flex');
    if (target3DWrapper) target3DWrapper.style.display = 'block';
    renderMiniTarget3DModel(targetGrid, size);
    
    populateProjGrid('proj-left', size, (c, r) => {
      let heightLevel = size - r;
      return maxRowHeights[size - 1 - c] >= heightLevel;
    });
    populateProjGrid('proj-back', size, (c, r) => {
      let heightLevel = size - r;
      return maxColHeights[size - 1 - c] >= heightLevel;
    });
    populateProjGrid('proj-bottom', size, (c, r) => {
      return targetGrid[r][c] > 0;
    });
  } else if (level === 2) {
    extraBoxes.forEach(box => {
      if (box.id === 'proj-bottom') box.style.display = 'none';
      else box.style.display = 'flex';
    });
    if (target3DWrapper) target3DWrapper.style.display = 'none';
    
    populateProjGrid('proj-left', size, (c, r) => {
      let heightLevel = size - r;
      return maxRowHeights[size - 1 - c] >= heightLevel;
    });
    populateProjGrid('proj-back', size, (c, r) => {
      let heightLevel = size - r;
      return maxColHeights[size - 1 - c] >= heightLevel;
    });
  } else {
    extraBoxes.forEach(box => box.style.display = 'none');
    if (target3DWrapper) target3DWrapper.style.display = 'none';
  }
}

function populateProjGrid(id, size, checkActiveFn) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement('div');
      cell.className = 'proj-cell';
      if (checkActiveFn(c, r)) {
        cell.classList.add('active');
      }
      el.appendChild(cell);
    }
  }
}

function renderMiniTarget3DModel(targetGrid, size) {
  const container = document.getElementById('target-3d-space');
  if (!container) return;
  container.innerHTML = '';
  
  const floor = document.createElement('div');
  floor.className = `voxel-floor-grid-plane size-${size}`;
  for (let i = 0; i < size * size; i++) {
    const floorCell = document.createElement('div');
    floorCell.className = 'voxel-floor-cell-plane';
    floor.appendChild(floorCell);
  }
  container.appendChild(floor);
  
  const halfGrid = (size - 1) / 2;
  const cubeWidth = 30;

  // Add directional billboard labels in target model
  const directions = [
    { text: 'ÖN', x: 0, z: (halfGrid + 0.95) * cubeWidth, rotY: 0 },
    { text: 'ARKA', x: 0, z: -(halfGrid + 0.95) * cubeWidth, rotY: 180 },
    { text: 'SOL', x: -(halfGrid + 0.95) * cubeWidth, z: 0, rotY: -90 },
    { text: 'SAĞ', x: (halfGrid + 0.95) * cubeWidth, z: 0, rotY: 90 }
  ];
  directions.forEach(d => {
    const lbl = document.createElement('div');
    lbl.className = 'voxel-dir-label';
    lbl.style.fontSize = '0.35rem';
    lbl.style.padding = '0.5px 2px';
    lbl.textContent = d.text;
    lbl.style.transform = `translate3d(${d.x}px, -4px, ${d.z}px) rotateY(${d.rotY}deg)`;
    container.appendChild(lbl);
  });
  
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const h = targetGrid[r][c];
      for (let y = 0; y < h; y++) {
        const cube = document.createElement('div');
        cube.className = 'cube';
        cube.style.width = '30px';
        cube.style.height = '30px';
        
        let xPos = (c - halfGrid) * cubeWidth;
        let zPos = (r - halfGrid) * cubeWidth;
        let yPos = y * cubeWidth;
        
        cube.style.transform = `translate3d(${xPos}px, ${-yPos}px, ${zPos}px)`;
        
        const faces = ['front', 'back', 'left', 'right', 'top', 'bottom'];
        faces.forEach(f => {
          const face = document.createElement('div');
          face.className = `cube-face ${f}`;
          face.style.width = '30px';
          face.style.height = '30px';
          if (f === 'front') face.style.transform = `rotateY(0deg) translateZ(15px)`;
          else if (f === 'back') face.style.transform = `rotateY(180deg) translateZ(15px)`;
          else if (f === 'right') face.style.transform = `rotateY(90deg) translateZ(15px)`;
          else if (f === 'left') face.style.transform = `rotateY(-90deg) translateZ(15px)`;
          else if (f === 'top') face.style.transform = `rotateX(90deg) translateZ(15px)`;
          else if (f === 'bottom') face.style.transform = `rotateX(-90deg) translateZ(15px)`;
          
          cube.appendChild(face);
        });
        container.appendChild(cube);
      }
    }
  }
}

function getVoxelLeaderboard() {
  const saved = localStorage.getItem('matematik_elements_leaderboard');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }
  return [
    { rank: 1, name: "Meryem Mirzahani", level: "3. Seviye", shapes: 8, score: 2000 },
    { rank: 2, name: "Öklid Savaşçıları", level: "2. Seviye", shapes: 6, score: 900 },
    { rank: 3, name: "Harezmi Timi", level: "1. Seviye", shapes: 4, score: 400 }
  ];
}

function saveVoxelScoreAndShowLeaderboard() {
  let list = getVoxelLeaderboard();
  let lvlText = `${vLevel}. Seviye`;
  
  list.push({ rank: 99, name: vGroupName, level: lvlText, shapes: vShapesDrawnCount, score: vScore });
  list.sort((a,b) => b.score - a.score);
  list = list.map((item, index) => ({ ...item, rank: index + 1 })).slice(0, 8);
  
  localStorage.setItem('matematik_elements_leaderboard', JSON.stringify(list));
  
  if (vGameoverMessage) vGameoverMessage.textContent = `Grup: ${vGroupName} | Seviye: ${lvlText} | Çizilen Şekil: ${vShapesDrawnCount} | Toplam Skor: ${vScore} Puan`;
  if (vGameoverPanel) vGameoverPanel.classList.add('active');
  
  renderVoxelLeaderboardTable(list);
}

function renderVoxelLeaderboardTable(list) {
  if (!vLeaderboardBody) return;
  vLeaderboardBody.innerHTML = '';
  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.rank}</td>
      <td>${item.name}</td>
      <td>${item.level}</td>
      <td>${item.shapes}</td>
      <td style="color: var(--neon-pink); font-weight: bold;">${item.score}</td>
    `;
    vLeaderboardBody.appendChild(tr);
  });
}

if (vRestartBtn) {
  vRestartBtn.addEventListener('click', () => {
    playClickSound();
    if (vGameoverPanel) vGameoverPanel.classList.remove('active');
    if (vIntroPanel) vIntroPanel.classList.add('active');
  });
}

function endElementsGame(dummy) {
  vGameActive = false;
  clearInterval(vTimerInterval);
}

// --- SHAPE LIBRARY MODAL BINDINGS ---
const elPeriodicModal = document.getElementById('el-periodic-modal');
const elOpenPeriodicBtn = document.getElementById('el-open-periodic-btn');
const elClosePeriodicBtn = document.getElementById('close-periodic-modal');

if (elOpenPeriodicBtn && elPeriodicModal) {
  elOpenPeriodicBtn.addEventListener('click', () => {
    playClickSound();
    elPeriodicModal.classList.add('active');
  });
}

if (elClosePeriodicBtn && elPeriodicModal) {
  elClosePeriodicBtn.addEventListener('click', () => {
    playClickSound();
    elPeriodicModal.classList.remove('active');
  });
}

if (elPeriodicModal) {
  elPeriodicModal.addEventListener('click', (e) => {
    if (e.target === elPeriodicModal) {
      playClickSound();
      elPeriodicModal.classList.remove('active');
    }
  });
}
