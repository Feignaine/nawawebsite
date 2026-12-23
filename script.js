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

const discordAvatar = document.querySelector("#discord-avatar");
const discordUsername = document.querySelector("#discord-username");
const discordTag = document.querySelector("#discord-tag");
const discordActivity = document.querySelector("#discord-activity");
const discordStatusDot = document.querySelector("#discord-status-dot");
const activityArt = document.querySelector("#activity-art");
const lanyardJoin = document.querySelector("#lanyard-join");
const discordId = "1017343583373770812";

function setDiscordStatus(status) {
  discordStatusDot.className = `status-dot ${status}`;
}

function renderDiscordPresence(data) {
  const user = data.discord_user;
  discordUsername.textContent = user.global_name || user.username || "Discord user";
  discordTag.textContent = user.primary_guild?.tag || "";
  discordTag.hidden = !user.primary_guild?.tag;
  setDiscordStatus(data.discord_status || "offline");
  lanyardJoin.hidden = true;

  if (user.avatar) {
    const format = user.avatar.startsWith("a_") ? "gif" : "png";
    discordAvatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${format}?size=128`;
  } else {
    const defaultAvatar = Number(user.discriminator || 0) % 5;
    discordAvatar.src = `https://cdn.discordapp.com/embed/avatars/${defaultAvatar}.png`;
  }

  const spotify = data.listening_to_spotify ? data.spotify : null;
  const activity = data.activities?.find((item) => item.type === 0 || item.type === 2);

  if (spotify) {
    discordActivity.textContent = `Listening to ${spotify.song} · ${spotify.artist}`;
    activityArt.src = spotify.album_art_url;
    activityArt.alt = `${spotify.album} album art`;
    activityArt.hidden = false;
  } else if (activity) {
    const verb = activity.type === 2 ? "Listening to" : "Playing";
    const description = [activity.name, activity.details, activity.state]
      .filter(Boolean)
      .join(" · ");
    discordActivity.textContent = `${verb} ${description}`;
    const externalArt = activity.assets?.large_image?.match(
      /^mp:external\/[^/]+\/https\/(.+)$/,
    );
    if (externalArt) {
      activityArt.src = `https://${externalArt[1]}`;
      activityArt.alt = activity.assets.large_text || `${activity.name} artwork`;
      activityArt.hidden = false;
    } else {
      activityArt.hidden = true;
    }
  } else {
    discordActivity.textContent =
      data.discord_status === "offline" ? "Currently offline" : "No activity right now";
    activityArt.hidden = true;
  }
}

async function updateDiscordPresence() {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`);
    const result = await response.json();

    if (result.success) {
      renderDiscordPresence(result.data);
      return;
    }

    if (result.error?.code === "user_not_monitored") {
      discordActivity.textContent = "Join Lanyard to enable live Discord activity";
      lanyardJoin.hidden = false;
      setDiscordStatus("offline");
      return;
    }

    discordActivity.textContent = "Discord status unavailable";
    setDiscordStatus("offline");
  } catch {
    discordActivity.textContent = "Could not load Discord status";
    setDiscordStatus("offline");
  }
}

updateDiscordPresence();
window.setInterval(updateDiscordPresence, 30_000);

const musicPlayButton = document.querySelector("#music-play");
const youtubePlayer = document.querySelector("#youtube-player");
const musicIframe = document.querySelector("#music-iframe");

musicPlayButton.addEventListener("click", () => {
  const shouldOpen = youtubePlayer.hidden;
  youtubePlayer.hidden = !shouldOpen;
  musicPlayButton.setAttribute("aria-expanded", String(shouldOpen));
  musicPlayButton.setAttribute(
    "aria-label",
    shouldOpen ? "Tutup pemutar Fuyu no Hanashi" : "Putar Fuyu no Hanashi di YouTube",
  );

  if (shouldOpen) {
    musicIframe.src =
      "https://www.youtube-nocookie.com/embed/bteDlpvTdqE?autoplay=1&playsinline=1&rel=0&origin=https%3A%2F%2Ffeignaine.github.io";
  } else {
    musicIframe.src = "";
  }
});
