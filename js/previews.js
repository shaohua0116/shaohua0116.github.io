(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/preview-cache.js').catch(() => {});
  }
  const pictures = document.querySelectorAll('picture[data-video]');
  if (!pictures.length || !('IntersectionObserver' in window)) return;

  const visible = new Set();
  function update(video) {
    if (document.hidden || !visible.has(video)) {
      video.pause();
      return;
    }
    video.play().catch(() => {}); // Autoplay restrictions leave the poster visible.
  }
  const playback = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      update(target);
    }
  });
  document.addEventListener('visibilitychange', () => visible.forEach(update));

  const nearby = new IntersectionObserver(entries => {
    for (const { target: picture, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(picture);
      const video = document.createElement('video');
      if (!video.canPlayType('video/mp4; codecs="avc1.42E01E"')) continue;
      video.className = picture.querySelector('img').className;
      video.muted = video.defaultMuted = video.loop = video.playsInline = true;
      video.setAttribute('aria-hidden', 'true');
      video.poster = picture.dataset.poster;
      video.preload = 'auto';
      video.onerror = () => {
        playback.unobserve(video);
        visible.delete(video);
        video.replaceWith(picture);
      };
      video.src = picture.dataset.video;
      picture.replaceWith(video);
      playback.observe(video);
    }
  }, { rootMargin: '300px 0px' });
  pictures.forEach(picture => nearby.observe(picture));
})();
