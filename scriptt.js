(() => {
  'use strict';

  const pageOrder = ['home', 'experience', 'projects', 'publications', 'future', 'contact'];
  const pageLabels = {
    home: 'HOME',
    experience: 'EXPERIENCE',
    projects: 'PROJECTS',
    publications: 'PUBLICATIONS',
    future: 'FUTURE PLAN',
    contact: 'CONTACT'
  };

  const pages = new Map(
    pageOrder.map((name) => [name, document.querySelector(`[data-page="${name}"]`)])
  );
  const navButtons = [...document.querySelectorAll('[data-page-target]')];
  const gotoButtons = [...document.querySelectorAll('[data-goto]')];
  const pageName = document.getElementById('pageName');
  const pageCount = document.getElementById('pageCount');
  const progressBar = document.getElementById('progressBar');
  const previousButton = document.getElementById('prevPage');
  const nextButton = document.getElementById('nextPage');
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = themeToggle?.querySelector('.theme-icon');
  const themeLabel = themeToggle?.querySelector('.theme-label');
  const profilePhoto = document.getElementById('profilePhoto');
  const portraitFrame = document.querySelector('.portrait-frame');

  let currentPage = 'home';
  let switching = false;

  function normalisePage(value) {
    return pageOrder.includes(value) ? value : 'home';
  }

  function updateNavigation(name) {
    navButtons.forEach((button) => {
      const active = button.dataset.pageTarget === name;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    const index = pageOrder.indexOf(name);
    if (pageName) pageName.textContent = pageLabels[name];
    if (pageCount) pageCount.textContent = `${String(index + 1).padStart(2, '0')} — ${String(pageOrder.length).padStart(2, '0')}`;
    if (progressBar) progressBar.style.width = `${((index + 1) / pageOrder.length) * 100}%`;
    if (previousButton) previousButton.disabled = index === 0;
    if (nextButton) nextButton.disabled = index === pageOrder.length - 1;
  }

  function showPage(name, options = {}) {
    const targetName = normalisePage(name);
    if (switching || targetName === currentPage) return;

    const previousPage = pages.get(currentPage);
    const nextPage = pages.get(targetName);
    if (!nextPage) return;

    switching = true;
    if (previousPage) {
      previousPage.classList.remove('is-active');
      previousPage.hidden = true;
      previousPage.setAttribute('aria-hidden', 'true');
    }

    nextPage.hidden = false;
    nextPage.setAttribute('aria-hidden', 'false');
    // Restart the page entrance animation when revisiting a panel.
    nextPage.classList.remove('is-active');
    void nextPage.offsetWidth;
    nextPage.classList.add('is-active');

    currentPage = targetName;
    updateNavigation(targetName);

    if (options.updateHash !== false) {
      history.replaceState(null, '', `#${targetName}`);
    }
    if (options.focus !== false) nextPage.focus({ preventScroll: true });

    window.setTimeout(() => { switching = false; }, 560);
  }

  // Navigation buttons and in-page calls to action.
  navButtons.forEach((button) => {
    button.addEventListener('click', () => showPage(button.dataset.pageTarget));
  });
  gotoButtons.forEach((button) => {
    button.addEventListener('click', () => showPage(button.dataset.goto));
  });

  // Previous / next controls make the site feel like a slide-based portfolio.
  previousButton?.addEventListener('click', () => {
    const index = pageOrder.indexOf(currentPage);
    if (index > 0) showPage(pageOrder[index - 1]);
  });
  nextButton?.addEventListener('click', () => {
    const index = pageOrder.indexOf(currentPage);
    if (index < pageOrder.length - 1) showPage(pageOrder[index + 1]);
  });

  // Keyboard navigation: left/right arrows move between pages unless focus is in a control.
  document.addEventListener('keydown', (event) => {
    const tag = event.target?.tagName?.toLowerCase();
    const isTyping = ['input', 'textarea', 'select'].includes(tag) || event.target?.isContentEditable;
    if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;

    const index = pageOrder.indexOf(currentPage);
    if (event.key === 'ArrowRight' && index < pageOrder.length - 1) {
      showPage(pageOrder[index + 1]);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      showPage(pageOrder[index - 1]);
    }
  });

  // Allow direct links such as example.com/#projects to open the relevant panel.
  function loadPageFromHash() {
    const requested = window.location.hash.replace('#', '').trim();
    const target = normalisePage(requested);
    if (target === currentPage) return;

    // Initial page load should not wait for the transition lock.
    const active = pages.get(currentPage);
    const targetPanel = pages.get(target);
    if (active) {
      active.hidden = true;
      active.classList.remove('is-active');
      active.setAttribute('aria-hidden', 'true');
    }
    if (targetPanel) {
      targetPanel.hidden = false;
      targetPanel.classList.add('is-active');
      targetPanel.setAttribute('aria-hidden', 'false');
    }
    currentPage = target;
    updateNavigation(target);
  }
  window.addEventListener('hashchange', loadPageFromHash);
  loadPageFromHash();
  updateNavigation(currentPage);

  // Light / dark theme toggle. Preference is saved in this browser.
  function applyTheme(theme) {
    const selectedTheme = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = selectedTheme;
    const switchTo = selectedTheme === 'dark' ? 'light' : 'dark';
    if (themeToggle) themeToggle.setAttribute('aria-label', `Switch to ${switchTo} theme`);
    if (themeIcon) themeIcon.textContent = selectedTheme === 'dark' ? '☼' : '☾';
    if (themeLabel) themeLabel.textContent = selectedTheme === 'dark' ? 'Light' : 'Dark';
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', selectedTheme === 'dark' ? '#101722' : '#f3f5f4');
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('ankit-portfolio-theme') || 'dark';
  } catch (error) {
    // The site still works if browser storage is disabled.
  }
  applyTheme(savedTheme);

  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      localStorage.setItem('ankit-portfolio-theme', nextTheme);
    } catch (error) {
      // Ignore storage restrictions; theme remains active for this visit.
    }
  });

  // Use the initials placeholder until the user adds their own portrait image.
  if (profilePhoto && portraitFrame) {
    profilePhoto.addEventListener('load', () => portraitFrame.classList.add('has-photo'));
    profilePhoto.addEventListener('error', () => portraitFrame.classList.remove('has-photo'));
    if (profilePhoto.complete && profilePhoto.naturalWidth > 0) portraitFrame.classList.add('has-photo');
  }

  // Automatically keep the copyright year current.
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
