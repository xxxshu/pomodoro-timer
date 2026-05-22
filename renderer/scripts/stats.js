const Stats = (() => {
  let statsData = {};
  let workDuration = 25;

  function init(data, workMin) {
    statsData = data || {};
    workDuration = workMin || 25;
    render();
  }

  function setWorkDuration(min) {
    workDuration = min;
  }

  function recordPomodoro() {
    const today = new Date().toISOString().slice(0, 10);
    if (!statsData[today]) {
      statsData[today] = { pomodoros: 0, totalWorkMinutes: 0 };
    }
    statsData[today].pomodoros += 1;
    statsData[today].totalWorkMinutes += workDuration;
    IpcBridge.saveStats(statsData);
    render();
  }

  function render() {
    const today = new Date().toISOString().slice(0, 10);
    const todayData = statsData[today] || { pomodoros: 0, totalWorkMinutes: 0 };

    // Today summary
    const hours = Math.floor(todayData.totalWorkMinutes / 60);
    const mins = todayData.totalWorkMinutes % 60;
    document.getElementById('stats-today').textContent =
      `今日：${todayData.pomodoros} 个番茄钟` +
      (todayData.totalWorkMinutes > 0 ? `  ·  专注 ${hours} 小时 ${mins} 分钟` : '');

    // Weekly bars
    renderWeekly();
  }

  function renderWeekly() {
    const container = document.getElementById('stats-weekly');
    const today = new Date();
    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const entry = statsData[key] || { pomodoros: 0 };
      days.push({
        label: dayNames[d.getDay()],
        count: entry.pomodoros,
        isToday: i === 0
      });
    }

    const maxCount = Math.max(1, ...days.map(d => d.count));

    container.innerHTML = days.map(d => {
      const pct = (d.count / maxCount) * 100;
      return `
        <div class="weekly-bar-wrapper">
          <div class="weekly-count">${d.count || ''}</div>
          <div class="weekly-bar${d.isToday ? ' today' : ''}" style="height:${pct}%;width:100%"></div>
          <div class="weekly-label">${d.label}</div>
        </div>`;
    }).join('');
  }

  return { init, setWorkDuration, recordPomodoro, render };
})();
