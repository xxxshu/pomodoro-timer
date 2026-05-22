const ProgressRing = (() => {
  const CIRCUMFERENCE = 2 * Math.PI * 90;
  let progressCircle = null;

  function init(container) {
    progressCircle = container.querySelector('.progress-ring__progress');
    if (progressCircle) {
      progressCircle.style.strokeDasharray = String(CIRCUMFERENCE);
      progressCircle.style.strokeDashoffset = '0';
    }
  }

  function setProgress(fraction) {
    if (!progressCircle) return;
    // fraction: remainingSeconds / totalSeconds
    // 1.0 (full remaining) -> dashoffset = 0 (full circle)
    // 0.0 (no remaining)  -> dashoffset = CIRCUMFERENCE (empty circle)
    const offset = CIRCUMFERENCE * (1 - fraction);
    progressCircle.style.strokeDashoffset = String(offset);
  }

  function setMode(mode) {
    if (!progressCircle) return;
    const style = getComputedStyle(document.documentElement);
    const color = mode === 'work'
      ? style.getPropertyValue('--color-primary').trim()
      : style.getPropertyValue('--color-text').trim();
    progressCircle.style.stroke = color;
  }

  function animateReset() {
    if (!progressCircle) return;
    progressCircle.style.transition = 'stroke-dashoffset 0.4s ease';
    progressCircle.style.strokeDashoffset = '0';
    setTimeout(() => {
      progressCircle.style.transition = '';
    }, 400);
  }

  return { init, setProgress, setMode, animateReset };
})();
