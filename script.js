const songVideo = document.querySelector("#worldcup-song-video");
const songCards = document.querySelectorAll(".song-card[data-video]");
const copyCaButton = document.querySelector(".copy-ca-button");

if (copyCaButton) {
  copyCaButton.addEventListener("click", async () => {
    const target = document.getElementById(copyCaButton.dataset.copyTarget);
    const address = target?.textContent?.trim();

    if (!address) {
      return;
    }

    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = address;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    copyCaButton.textContent = "Copied";
    window.setTimeout(() => {
      copyCaButton.textContent = "Copy";
    }, 1400);
  });
}

if (songVideo && songCards.length) {
  const player = songVideo.closest(".custom-video-player");
  const overlayButton = player.querySelector(".player-overlay");
  const playButton = player.querySelector(".player-play");
  const muteButton = player.querySelector(".player-mute");
  const fullscreenButton = player.querySelector(".player-fullscreen");
  const progressInput = player.querySelector(".player-progress");
  const currentTimeText = player.querySelector(".current-time");
  const durationText = player.querySelector(".duration");
  const activeYear = document.querySelector("#active-song-year");
  const activeTitle = document.querySelector("#active-song-title");
  const activeArtist = document.querySelector("#active-song-artist");

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) {
      return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
  };

  const updatePlayState = () => {
    const isPlaying = !songVideo.paused && !songVideo.ended;
    player.classList.toggle("is-playing", isPlaying);
    playButton.classList.toggle("is-playing", isPlaying);
    overlayButton.setAttribute(
      "aria-label",
      `${isPlaying ? "Pause" : "Play"} selected World Cup song`
    );
    playButton.setAttribute(
      "aria-label",
      `${isPlaying ? "Pause" : "Play"} selected World Cup song`
    );
  };

  const updateMuteState = () => {
    muteButton.classList.toggle("is-muted", songVideo.muted);
    muteButton.setAttribute(
      "aria-label",
      `${songVideo.muted ? "Unmute" : "Mute"} selected World Cup song`
    );
  };

  const updateTimeState = () => {
    const duration = songVideo.duration || 0;
    const currentTime = songVideo.currentTime || 0;
    const progress = duration ? (currentTime / duration) * 100 : 0;

    currentTimeText.textContent = formatTime(currentTime);
    durationText.textContent = formatTime(duration);
    progressInput.value = progress;
  };

  const setActiveCard = (selectedCard) => {
    songCards.forEach((card) => {
      const isSelected = card === selectedCard;
      card.classList.toggle("is-active", isSelected);
      card.setAttribute("aria-pressed", isSelected.toString());
    });
  };

  const loadSong = (card) => {
    const nextVideo = card.dataset.video;
    const isSameSong = songVideo.getAttribute("src") === nextVideo;

    setActiveCard(card);
    activeYear.textContent = card.dataset.year;
    activeTitle.textContent = card.dataset.title;
    activeArtist.textContent = card.dataset.artist;

    if (!isSameSong) {
      songVideo.pause();
      songVideo.setAttribute("src", nextVideo);
      songVideo.setAttribute("poster", card.dataset.poster);
      songVideo.load();
      progressInput.value = 0;
      currentTimeText.textContent = "0:00";
      durationText.textContent = "0:00";
    }

    songVideo.play().catch(updatePlayState);
  };

  const togglePlayback = () => {
    if (songVideo.paused || songVideo.ended) {
      songVideo.play().catch(updatePlayState);
    } else {
      songVideo.pause();
    }
  };

  songCards.forEach((card) => {
    card.addEventListener("click", () => loadSong(card));
  });

  overlayButton.addEventListener("click", togglePlayback);
  playButton.addEventListener("click", togglePlayback);

  muteButton.addEventListener("click", () => {
    songVideo.muted = !songVideo.muted;
    updateMuteState();
  });

  fullscreenButton.addEventListener("click", () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }

    player.requestFullscreen?.();
  });

  progressInput.addEventListener("input", () => {
    if (!songVideo.duration) {
      return;
    }

    songVideo.currentTime =
      (Number(progressInput.value) / 100) * songVideo.duration;
  });

  songVideo.addEventListener("play", updatePlayState);
  songVideo.addEventListener("pause", updatePlayState);
  songVideo.addEventListener("ended", updatePlayState);
  songVideo.addEventListener("timeupdate", updateTimeState);
  songVideo.addEventListener("loadedmetadata", updateTimeState);
  songVideo.addEventListener("volumechange", updateMuteState);

  updatePlayState();
  updateMuteState();
  updateTimeState();
}
