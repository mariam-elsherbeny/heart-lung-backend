document.addEventListener('DOMContentLoaded', () => {
  const preloader    = document.getElementById('preloader');
  const percentageEl = document.getElementById('loading-percentage');

  let pct = 0;

  const timer = setInterval(() => {
    pct = Math.min(pct + 2, 100);
    percentageEl.textContent = `${pct}%`;

    if (pct === 100) {
      clearInterval(timer);
      preloader.classList.add('hide');

      setTimeout(() => {
        preloader.remove();
        document.body.classList.add('show-welcome');

        setTimeout(() => {
          document.body.classList.remove('show-welcome');
          document.body.classList.add('loaded');
        }, 2000);
      }, 700);
    }
  }, 60);
});