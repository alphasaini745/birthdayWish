const introLines = [
  "Initializing birthday protocol...",
  "Target detected: Someone special 👀",
  "From: An engineer with extra effort 😌"
];

const typewriterTarget = document.getElementById("typewriter-text");
const surpriseButton = document.getElementById("surprise-btn");

if (typewriterTarget) {
  runTypewriter(introLines, typewriterTarget);
}

if (surpriseButton) {
  surpriseButton.addEventListener("click", () => {
    window.location.href = "birthday.html";
  });
}

const popup = document.getElementById("popup");
const yesButton = document.getElementById("yes-btn");
const noButton = document.getElementById("no-btn");
const closePopupButton = document.getElementById("close-popup");
const noMessage = document.getElementById("no-message");
const floatingLayer = document.getElementById("floating-layer");
const musicToggle = document.getElementById("music-toggle");

let noHoverCount = 0;
let audioContext;
let musicInterval;
let currentOscillators = [];
let musicEnabled = false;
let melodyTimeouts = [];

if (floatingLayer) {
  launchFloatingItems();
}

if (yesButton && popup) {
  yesButton.addEventListener("click", () => {
    popup.classList.remove("hidden");
  });
}

if (closePopupButton && popup) {
  closePopupButton.addEventListener("click", () => {
    popup.classList.add("hidden");
  });
}

if (popup) {
  popup.addEventListener("click", (event) => {
    if (event.target === popup) {
      popup.classList.add("hidden");
    }
  });
}

if (noButton) {
  noButton.addEventListener("mouseenter", moveNoButton);
  noButton.addEventListener("click", moveNoButton);
  noButton.addEventListener("touchstart", moveNoButton, { passive: true });
}

if (musicToggle) {
  musicToggle.addEventListener("click", toggleMusic);
}

function runTypewriter(lines, element) {
  let lineIndex = 0;
  let charIndex = 0;
  let output = "";

  function typeNextCharacter() {
    if (lineIndex >= lines.length) {
      return;
    }

    output += lines[lineIndex][charIndex];
    element.textContent = output;
    charIndex += 1;

    if (charIndex < lines[lineIndex].length) {
      setTimeout(typeNextCharacter, 45);
      return;
    }

    output += "\n";
    element.textContent = output;
    lineIndex += 1;
    charIndex = 0;
    setTimeout(typeNextCharacter, 380);
  }

  typeNextCharacter();
}

function moveNoButton() {
  if (!noButton) {
    return;
  }

  const area = document.getElementById("question-area");
  if (!area) {
    return;
  }

  const areaRect = area.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const maxX = Math.max(areaRect.width - buttonRect.width, 0);
  const maxY = Math.max(areaRect.height - buttonRect.height, 0);
  const nextX = Math.random() * maxX;
  const nextY = Math.random() * maxY;

  noButton.style.position = "absolute";
  noButton.style.left = `${nextX}px`;
  noButton.style.top = `${nextY}px`;

  noHoverCount += 1;
  if (noHoverCount >= 4 && noMessage) {
    noMessage.textContent = "System error: 'No' is not a valid option 😂";
  }
}

function launchFloatingItems() {
  const symbols = ["💖", "✨", "🎉", "💕"];

  setInterval(() => {
    const item = document.createElement("span");
    item.className = "floating-item";
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    item.style.left = `${Math.random() * 100}%`;
    item.style.animationDuration = `${5 + Math.random() * 4}s`;
    item.style.fontSize = `${1 + Math.random() * 1.1}rem`;
    floatingLayer.appendChild(item);

    setTimeout(() => {
      item.remove();
    }, 9000);
  }, 450);
}

function toggleMusic() {
  if (!musicEnabled) {
    startMusic();
  } else {
    stopMusic();
  }

  musicEnabled = !musicEnabled;
  musicToggle.textContent = musicEnabled ? "Music: On" : "Music: Off";
  musicToggle.setAttribute("aria-pressed", String(musicEnabled));
}

function startMusic() {
  audioContext = audioContext || new window.AudioContext();
  const melody = [
    { note: "G4", beats: 1 },
    { note: "G4", beats: 1 },
    { note: "A4", beats: 2 },
    { note: "G4", beats: 2 },
    { note: "C5", beats: 2 },
    { note: "B4", beats: 4 },
    { note: "G4", beats: 1 },
    { note: "G4", beats: 1 },
    { note: "A4", beats: 2 },
    { note: "G4", beats: 2 },
    { note: "D5", beats: 2 },
    { note: "C5", beats: 4 },
    { note: "G4", beats: 1 },
    { note: "G4", beats: 1 },
    { note: "G5", beats: 2 },
    { note: "E5", beats: 2 },
    { note: "C5", beats: 2 },
    { note: "B4", beats: 2 },
    { note: "A4", beats: 4 },
    { note: "F5", beats: 1 },
    { note: "F5", beats: 1 },
    { note: "E5", beats: 2 },
    { note: "C5", beats: 2 },
    { note: "D5", beats: 2 },
    { note: "C5", beats: 4 }
  ];
  const beatLength = 320;
  const totalDuration = melody.reduce((sum, item) => sum + item.beats * beatLength, 0);

  scheduleMelody(melody, beatLength);
  musicInterval = setInterval(() => {
    scheduleMelody(melody, beatLength);
  }, totalDuration);
}

function stopMusic() {
  clearInterval(musicInterval);
  melodyTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
  melodyTimeouts = [];

  currentOscillators.forEach(({ oscillator, gainNode }) => {
    gainNode.gain.cancelScheduledValues(audioContext.currentTime);
    gainNode.gain.setValueAtTime(gainNode.gain.value, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);
    oscillator.stop(audioContext.currentTime + 0.22);
  });

  currentOscillators = [];
}

function scheduleMelody(melody, beatLength) {
  let delay = 0;

  melody.forEach(({ note, beats }) => {
    const frequency = noteToFrequency(note);
    const duration = beats * beatLength;
    const timeoutId = setTimeout(() => {
      playNote(frequency, duration);
    }, delay);

    melodyTimeouts.push(timeoutId);
    delay += duration;
  });
}

function playNote(frequency, duration) {
  if (!audioContext) {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gainNode.gain.setValueAtTime(0.001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.05, audioContext.currentTime + 0.05);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration / 1000);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration / 1000 + 0.03);

  currentOscillators.push({ oscillator, gainNode });
  oscillator.onended = () => {
    currentOscillators = currentOscillators.filter((entry) => entry.oscillator !== oscillator);
  };
}

function noteToFrequency(note) {
  const frequencies = {
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99
  };

  return frequencies[note];
}
