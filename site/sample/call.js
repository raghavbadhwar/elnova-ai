for (const group of document.querySelectorAll('#voice [data-call]')) {
  const card = group.querySelector('.callCard')
  const player = card.querySelector('audio')
  const controls = card.querySelector('.callControls')
  const button = controls.querySelector('button')
  const seek = controls.querySelector('input')
  const time = controls.querySelector('time')
  const status = card.querySelector('[role=status]')
  const lines = [...card.querySelectorAll('li')]
  const duration = Number(group.dataset.duration)
  const source = player.src
  seek.max = duration
  seek.disabled = true
  player.onloadedmetadata = () => { seek.disabled = false }

  function display() {
    const t = player.currentTime
    const end = player.ended
    const playing = !player.paused && !end
    const label = playing ? 'Pause' : end ? 'Replay' : t ? 'Resume' : 'Play'
    button.setAttribute('aria-label', label + ' sample call')
    button.querySelector('path').setAttribute('d', playing
      ? 'M5 4h5v16H5zM14 4h5v16h-5z'
      : 'M6 3 21 12 6 21Z')
    seek.value = t
    seek.setAttribute('aria-valuetext', Math.floor(t) + ' seconds')
    controls.style.setProperty('--elapsed', (100 * t / duration) + '%')
    time.textContent = '0:' + String(Math.max(0, Math.ceil(duration - t))).padStart(2, '0')
    lines.forEach((line, i) => {
      if (!end && t >= line.dataset.start && (!lines[i+1] || t < lines[i+1].dataset.start)) {
        line.setAttribute('aria-current', 'true')
      } else line.removeAttribute('aria-current')
    })
  }

  button.onclick = async () => {
    if (!player.paused) return player.pause()
    status.textContent = ''
    try {
      // The preview server has no byte ranges. A small local blob keeps seeking usable.
      if (player.src === source || player.error) {
        button.disabled = true
        status.textContent = 'Loading sample…'
        const response = await fetch(source)
        if (!response.ok) throw new Error('Sample unavailable')
        if (player.src !== source) URL.revokeObjectURL(player.src)
        player.src = URL.createObjectURL(await response.blob())
        status.textContent = ''
      }
      if (player.ended) player.currentTime = 0
      if (!group.closest('[hidden]')) await player.play()
    } catch (error) {
      if (error.name !== 'AbortError') {
        status.textContent = 'Audio unavailable. Try again or read the transcript above.'
      }
    } finally {
      button.disabled = false
    }
  }
  seek.oninput = () => { player.currentTime = Number(seek.value) }
  for (const event of ['play', 'pause', 'timeupdate', 'ended', 'seeked', 'error']) {
    player.addEventListener(event, display)
  }
  display()
  controls.hidden = false
  player.controls = false
}
