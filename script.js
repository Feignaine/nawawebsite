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
const playIcon = document.querySelector("#play-icon");
const playerStatus = document.querySelector("#player-status");
const progress = document.querySelector("#track-progress");
const currentTimeLabel = document.querySelector("#current-time");
const totalTimeLabel = document.querySelector("#total-time");
const songVideoId = "bteDlpvTdqE";
let musicPlayer;
let progressTimer;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "--:--";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function updateProgress() {
  if (!musicPlayer || !musicPlayer.getDuration()) return;

  const duration = musicPlayer.getDuration();
  const current = musicPlayer.getCurrentTime();
  currentTimeLabel.textContent = formatTime(current);
  totalTimeLabel.textContent = formatTime(duration);
  progress.value = String(Math.round((current / duration) * 1000));
  progress.disabled = false;
}

function handlePlayerState(event) {
  const states = window.YT.PlayerState;

  if (event.data === states.PLAYING) {
    playIcon.textContent = "Ⅱ";
    musicPlayButton.setAttribute("aria-label", "Jeda Fuyu no Hanashi");
    playerStatus.textContent = "Now playing from YouTube";
    if (!progressTimer) progressTimer = window.setInterval(updateProgress, 500);
  } else if (event.data === states.PAUSED) {
    playIcon.textContent = "▶";
    musicPlayButton.setAttribute("aria-label", "Lanjutkan Fuyu no Hanashi");
    playerStatus.textContent = "Paused";
    updateProgress();
  } else if (event.data === states.ENDED) {
    playIcon.textContent = "▶";
    musicPlayButton.setAttribute("aria-label", "Putar ulang Fuyu no Hanashi");
    playerStatus.textContent = "Track ended";
    progress.value = "0";
    currentTimeLabel.textContent = "0:00";
    window.clearInterval(progressTimer);
    progressTimer = undefined;
  }
}

function createMusicPlayer() {
  musicPlayer = new window.YT.Player("youtube-frame", {
    width: "100%",
    height: "200",
    videoId: songVideoId,
    host: "https://www.youtube-nocookie.com",
    playerVars: {
      autoplay: 1,
      controls: 1,
      origin: window.location.origin,
      playsinline: 1,
      rel: 0,
    },
    events: {
      onReady(event) {
        event.target.playVideo();
        updateProgress();
      },
      onStateChange: handlePlayerState,
      onError(event) {
        playerStatus.textContent = `YouTube playback unavailable (${event.data}); use the YouTube link below`;
      },
    },
  });
}

function loadYouTubeApi() {
  if (window.YT?.Player) {
    createMusicPlayer();
    return;
  }

  playerStatus.textContent = "Loading YouTube player…";
  window.onYouTubeIframeAPIReady = createMusicPlayer;
  const apiScript = document.createElement("script");
  apiScript.src = "https://www.youtube.com/iframe_api";
  apiScript.onerror = () => {
    playerStatus.textContent = "YouTube player could not load; use the YouTube link below";
  };
  document.head.append(apiScript);
}

musicPlayButton.addEventListener("click", () => {
  if (!musicPlayer) {
    youtubePlayer.hidden = false;
    loadYouTubeApi();
    return;
  }

  const state = musicPlayer.getPlayerState();
  if (state === window.YT.PlayerState.PLAYING) {
    musicPlayer.pauseVideo();
  } else {
    musicPlayer.playVideo();
  }
});

progress.addEventListener("input", () => {
  if (!musicPlayer) return;

  const duration = musicPlayer.getDuration();
  musicPlayer.seekTo((Number(progress.value) / 1000) * duration, true);
});
