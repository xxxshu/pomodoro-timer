const Timer = (() => {
  let mode = 'work';        // 'work' | 'shortBreak' | 'longBreak'
  let state = 'idle';       // 'idle' | 'running' | 'paused' | 'finished'
  let totalSeconds = 1500;
  let remainingSeconds = 1500;
  let completedPomodoros = 0;
  let tickTimer = null;
  let tickStart = null;
  let anchorSeconds = 1500;

  let durations = {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4
  };

  const listeners = {};

  function on(event, cb) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(cb);
  }

  function emit(event, data) {
    if (listeners[event]) {
      listeners[event].forEach(cb => cb(data));
    }
  }

  function _durationForMode(m) {
    if (m === 'work') return durations.workDuration * 60;
    if (m === 'shortBreak') return durations.shortBreakDuration * 60;
    return durations.longBreakDuration * 60;
  }

  function _stopTicking() {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function _tick() {
    const elapsed = Math.floor((Date.now() - tickStart) / 1000);
    remainingSeconds = Math.max(0, anchorSeconds - elapsed);
    emit('tick', { remainingSeconds, totalSeconds, mode, state });

    if (remainingSeconds <= 0) {
      _stopTicking();
      state = 'finished';
      if (mode === 'work') {
        completedPomodoros++;
        emit('pomodoroIncremented', { count: completedPomodoros });
      }
      emit('stateChange', { mode, state, remainingSeconds });
      emit('sessionComplete', { mode });
    }
  }

  function _startTicking() {
    tickStart = Date.now();
    anchorSeconds = remainingSeconds;
    tickTimer = setInterval(_tick, 200);
  }

  function _setMode(newMode) {
    mode = newMode;
    totalSeconds = _durationForMode(mode);
    remainingSeconds = totalSeconds;
  }

  function _nextBreakMode() {
    if (completedPomodoros > 0 && completedPomodoros % durations.longBreakInterval === 0) {
      return 'longBreak';
    }
    return 'shortBreak';
  }

  function init(settings) {
    if (settings) updateDurations(settings);
    _setMode('work');
    state = 'idle';
    completedPomodoros = 0;
  }

  function updateDurations(settings) {
    durations.workDuration = settings.workDuration;
    durations.shortBreakDuration = settings.shortBreakDuration;
    durations.longBreakDuration = settings.longBreakDuration;
    durations.longBreakInterval = settings.longBreakInterval;
  }

  function start() {
    if (state === 'running') return;

    if (state === 'finished') {
      // Transition to next phase
      if (mode === 'work') {
        _setMode(_nextBreakMode());
      } else {
        _setMode('work');
      }
    }

    state = 'running';
    _startTicking();
    emit('stateChange', { mode, state, remainingSeconds });
  }

  function pause() {
    if (state !== 'running') return;
    _stopTicking();
    state = 'paused';
    emit('stateChange', { mode, state, remainingSeconds });
  }

  function reset() {
    _stopTicking();
    _setMode(mode);
    state = 'idle';
    emit('stateChange', { mode, state, remainingSeconds });
  }

  function skip() {
    // Only valid during breaks
    if (mode === 'work') return;
    _stopTicking();
    _setMode('work');
    state = 'idle';
    emit('stateChange', { mode, state, remainingSeconds });
  }

  function getState() {
    return { mode, state, totalSeconds, remainingSeconds, completedPomodoros };
  }

  return { init, updateDurations, start, pause, reset, skip, getState, on };
})();
