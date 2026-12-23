const character = document.querySelector("#character");
const stage = document.querySelector(".character-stage");

function moveCharacter(event) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  const mobileOffset = window.innerWidth <= 600 ? "translateX(50%) " : "";

  character.style.transform =
    `${mobileOffset}rotateY(${x * 8}deg) rotateX(${y * -5}deg)`;
}

stage.addEventListener("pointermove", moveCharacter);
stage.addEventListener("pointerleave", () => {
  character.style.transform =
    window.innerWidth <= 600 ? "translateX(50%)" : "";
});
