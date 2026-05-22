const Controls = (() => {
  let btnStartPause, btnReset, btnSkip, btnPin;
  let _onStartPause, _onReset, _onSkip, _onPinToggle;

  function init(callbacks) {
    btnStartPause = document.getElementById('btn-start-pause');
    btnReset = document.getElementById('btn-reset');
    btnSkip = document.getElementById('btn-skip');
    btnPin = document.getElementById('btn-pin');

    _onStartPause = callbacks.onStartPause;
    _onReset = callbacks.onReset;
    _onSkip = callbacks.onSkip;
    _onPinToggle = callbacks.onPinToggle;

    btnStartPause.addEventListener('click', () => _onStartPause && _onStartPause());
    btnReset.addEventListener('click', () => _onReset && _onReset());
    btnSkip.addEventListener('click', () => _onSkip && _onSkip());
    btnPin.addEventListener('click', () => _onPinToggle && _onPinToggle());
  }

  function updateUI(timerState) {
    const { mode, state } = timerState;

    // Start/Pause button
    if (state === 'idle') {
      if (mode === 'work') {
        btnStartPause.textContent = '开始';
      } else {
        btnStartPause.textContent = '开始休息';
      }
    } else if (state === 'running') {
      btnStartPause.textContent = '暂停';
    } else if (state === 'paused') {
      btnStartPause.textContent = '继续';
    } else if (state === 'finished') {
      btnStartPause.textContent = mode === 'work' ? '去休息' : '开始工作';
    }

    // Reset visible only when not idle
    btnReset.classList.toggle('hidden', state === 'idle');

    // Skip visible only during breaks (running or paused)
    const isBreak = mode === 'shortBreak' || mode === 'longBreak';
    const breakActive = isBreak && (state === 'running' || state === 'paused');
    btnSkip.classList.toggle('hidden', !breakActive);
  }

  function setPinned(pinned) {
    btnPin.classList.toggle('pinned', pinned);
  }

  return { init, updateUI, setPinned };
})();
