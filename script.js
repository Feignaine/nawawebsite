const wallpaper = document.querySelector(".wallpaper");
const video = document.querySelector("#wallpaper-video");

video.addEventListener("canplay", () => {
  video.play().catch(() => {});
});

wallpaper.addEventListener("pointermove", (event) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const x = event.clientX / window.innerWidth - 0.5;
  const y = event.clientY / window.innerHeight - 0.5;
  video.style.transform =
    `translate(calc(-50% + ${x * -8}px), calc(-50% + ${y * -6}px)) scale(1.12)`;
});

wallpaper.addEventListener("pointerleave", () => {
  video.style.transform = "translate(-50%, -50%) scale(1.12)";
});

const discordButton = document.querySelector("#discord-copy");
const copyStatus = document.querySelector("#copy-status");

discordButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("nawaeru.");
    copyStatus.textContent = "Discord username copied";
  } catch {
    copyStatus.textContent = "Discord username: nawaeru.";
  }
});
