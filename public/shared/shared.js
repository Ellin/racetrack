export function addFullscreenBtn() {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<button class="fullscreen-btn">Fullscreen</button>`,
  );
  const fullscreenBtn = document.querySelector(".fullscreen-btn");

  fullscreenBtn.addEventListener("click", () => {
    document.documentElement.requestFullscreen();
  });

  document.addEventListener("fullscreenchange", () => {
    fullscreenBtn.classList.toggle("hidden");
  });
}

export function addConnectErrorBanner() {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="connect-error hidden">Error: Unable to connect to server</div>`,
  );
}

export function handleConnectError(errorMsg) {
  if (errorMsg !== "xhr poll error") {
    alert(errorMsg);
  }
}

export function handleDisconnection() {
  document.body.querySelector(".connect-error").classList.remove("hidden");
}

export function hideConnectError() {
  document.body.querySelector(".connect-error").classList.add("hidden");
}
