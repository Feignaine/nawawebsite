const character = document.querySelector("#character");
const stage = document.querySelector(".character-stage");
const quoteCard = document.querySelector(".quote-card");
const quote = document.querySelector("#quote");
const askButton = document.querySelector(".curiosity-button");
const soundToggle = document.querySelector(".sound-toggle");
const soundLabel = document.querySelector(".sound-label");

const quotes = [
  "I’m interested!<br/>Tell me more.",
  "What happened next?",
  "There must be<br/>a mystery here.",
  "Please, one more<br/>question.",
];

let quoteIndex = 0;
let ambientContext;
let ambientNodes;

function updateCharacter(event) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  character.style.transform =
    `translateX(${window.innerWidth <= 600 ? "50%" : "0"}) ` +
    `rotateY(${x * 7}deg) rotateX(${y * -5}deg)`;
}

stage.addEventListener("pointermove", updateCharacter);
stage.addEventListener("pointerleave", () => {
  character.style.transform =
    window.innerWidth <= 600 ? "translateX(50%)" : "translateX(0)";
});

askButton.addEventListener("click", () => {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  quote.style.opacity = "0";

  setTimeout(() => {
    quote.innerHTML = quotes[quoteIndex];
    quote.style.opacity = "1";
  }, 150);

  quoteCard.animate(
    [
      { transform: "translateY(0) scale(1)" },
      { transform: "translateY(-8px) scale(1.04)" },
      { transform: "translateY(0) scale(1)" },
    ],
    { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" },
  );
});

function createAmbientSound() {
  ambientContext = new (window.AudioContext || window.webkitAudioContext)();
  const gain = ambientContext.createGain();
  const filter = ambientContext.createBiquadFilter();
  const bufferSize = ambientContext.sampleRate * 2;
  const buffer = ambientContext.createBuffer(1, bufferSize, ambientContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.12;
  }

  const source = ambientContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 520;
  gain.gain.value = 0.035;
  source.connect(filter).connect(gain).connect(ambientContext.destination);
  source.start();
  ambientNodes = { source, gain };
}

soundToggle.addEventListener("click", async () => {
  if (!ambientContext) createAmbientSound();
  if (ambientContext.state === "suspended") await ambientContext.resume();

  const active = soundToggle.classList.toggle("active");
  ambientNodes.gain.gain.setTargetAtTime(active ? 0.035 : 0, ambientContext.currentTime, 0.08);
  soundLabel.textContent = active ? "Ambient on" : "Ambient off";
  soundToggle.setAttribute("aria-label", active ? "Matikan suara" : "Aktifkan suara");
});
