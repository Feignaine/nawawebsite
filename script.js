document.querySelector(".card").animate(
  [
    { opacity: 0, transform: "translateY(18px)" },
    { opacity: 1, transform: "translateY(0)" },
  ],
  { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)" },
);
