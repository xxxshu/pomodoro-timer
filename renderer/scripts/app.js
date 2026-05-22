(async function init() {
  // 1. Load persisted data
  const settings = await IpcBridge.getSettings();
  const statsData = await IpcBridge.getStats();

  // 2. Initialize modules
  Timer.init(settings);
  ProgressRing.init(document.getElementById('progress-ring-container'));
  Stats.init(statsData, settings.workDuration);

  Controls.init({
    onStartPause() {
      const { state, mode } = Timer.getState();
      if (state === 'idle' || state === 'finished') {
        Timer.start();
      } else if (state === 'running') {
        Timer.pause();
      } else if (state === 'paused') {
        Timer.start();
      }
    },
    onReset() {
      Timer.reset();
    },
    onSkip() {
      Timer.skip();
    },
    async onPinToggle() {
      const current = await IpcBridge.getAlwaysOnTop();
      const next = !current;
      // Persist in settings
      const s = await IpcBridge.getSettings();
      s.alwaysOnTop = next;
      await IpcBridge.saveSettings(s);
      await IpcBridge.setAlwaysOnTop(next);
      Controls.setPinned(next);
    }
  });

  Settings.init(settings, {
    async onSave(newSettings) {
      const current = await IpcBridge.getSettings();
      newSettings.alwaysOnTop = current.alwaysOnTop;
      IpcBridge.saveSettings(newSettings);
      Timer.updateDurations(newSettings);
      Stats.setWorkDuration(newSettings.workDuration);
    }
  });

  // 3. Tray commands
  IpcBridge.onTrayCommand((cmd) => {
    if (cmd === 'toggle') {
      const { state } = Timer.getState();
      if (state === 'running') {
        Timer.pause();
      } else {
        Timer.start();
      }
    } else if (cmd === 'reset') {
      Timer.reset();
    }
  });

  // 4. Timer events -> UI updates
  Timer.on('tick', (data) => {
    ProgressRing.setProgress(data.remainingSeconds / data.totalSeconds);
    const mins = Math.floor(data.remainingSeconds / 60);
    const secs = data.remainingSeconds % 60;
    document.getElementById('timer-minutes').textContent = String(mins).padStart(2, '0');
    document.getElementById('timer-seconds').textContent = String(secs).padStart(2, '0');
  });

  Timer.on('stateChange', (data) => {
    ProgressRing.setProgress(data.remainingSeconds / data.totalSeconds);
    ProgressRing.setMode(data.mode);

    Controls.updateUI(data);
    updateStatusLabel(data);
    updateDisplay(data);

    if (data.state === 'idle') {
      ProgressRing.animateReset();
    }
  });

  Timer.on('sessionComplete', async (data) => {
    if (data.mode === 'work') {
      await Stats.recordPomodoro();
    }

    const title = data.mode === 'work' ? '工作完成！' : '休息结束！';
    const body = data.mode === 'work'
      ? '该休息一下了。'
      : '准备开始工作。';
    IpcBridge.showNotification(title, body);

    // Auto-transition: work -> break (auto), break -> work (manual, via state=finished)
    // The timer won't auto-start; user clicks "Take a Break" or "Start Working"
  });

  Timer.on('pomodoroIncremented', (data) => {
    document.getElementById('counter-value').textContent = String(data.count);
  });

  // 5. Initial UI state
  const isPinned = await IpcBridge.getAlwaysOnTop();
  Controls.setPinned(isPinned);

  // Render initial display
  const initial = Timer.getState();
  updateDisplay(initial);
  updateStatusLabel(initial);

  function updateDisplay(data) {
    const mins = Math.floor(data.remainingSeconds / 60);
    const secs = data.remainingSeconds % 60;
    document.getElementById('timer-minutes').textContent = String(mins).padStart(2, '0');
    document.getElementById('timer-seconds').textContent = String(secs).padStart(2, '0');
  }

  function updateStatusLabel(data) {
    const label = document.getElementById('status-label');
    const colon = document.getElementById('timer-colon');
    label.classList.remove('mode-work', 'mode-shortBreak', 'mode-longBreak');

    if (data.state === 'idle' && data.mode === 'work') {
      label.textContent = '就绪';
      colon.style.animationPlayState = 'paused';
    } else if (data.state === 'idle' && data.mode !== 'work') {
      label.textContent = data.mode === 'shortBreak' ? '短休息' : '长休息';
      colon.style.animationPlayState = 'paused';
    } else if (data.state === 'running') {
      colon.style.animationPlayState = 'running';
      if (data.mode === 'work') {
        label.textContent = '专注中';
        label.classList.add('mode-work');
      } else if (data.mode === 'shortBreak') {
        label.textContent = '短休息';
        label.classList.add('mode-shortBreak');
      } else {
        label.textContent = '长休息';
        label.classList.add('mode-longBreak');
      }
    } else if (data.state === 'paused') {
      label.textContent = '已暂停';
      colon.style.animationPlayState = 'paused';
    } else if (data.state === 'finished') {
      label.textContent = data.mode === 'work' ? '干得好！' : '休息结束';
      colon.style.animationPlayState = 'paused';
    }
  }
})();
