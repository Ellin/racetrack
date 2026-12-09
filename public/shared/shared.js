export function addFullscreenBtn() {
    document.body.insertAdjacentHTML("beforeend", `<button class="fullscreen-btn">Fullscreen</button>`);
    const fullscreenBtn = document.querySelector('.fullscreen-btn');
    
    fullscreenBtn.addEventListener('click', () => {
        document.documentElement.requestFullscreen();
    })

    document.addEventListener('fullscreenchange', () => {
        fullscreenBtn.classList.toggle('hidden');
    })
}
