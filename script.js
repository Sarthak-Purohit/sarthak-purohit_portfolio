// ============================================
// TERMINAL PORTFOLIO - Sarthak
// Interactive Terminal Controller
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // === Element References ===
  const treeItems = document.querySelectorAll('.tree-item[data-section]');
  const sections = document.querySelectorAll('.terminal-section');
  const pathBar = document.querySelector('.content-path-bar');
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  const contentScroll = document.querySelector('.content-scroll');
  const commandInput = document.querySelector('.command-input');
  const monitorBars = document.querySelectorAll('.monitor-bar-fill');
  const tabs = document.querySelectorAll('.tab[data-section]');

  // === Navigation State ===
  let currentSection = 'about';

  // === Section Navigation ===
  function navigateTo(sectionId) {
    // Update active tree item
    treeItems.forEach(item => {
      item.classList.toggle('active', item.dataset.section === sectionId);
    });

    // Update tabs
    tabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.section === sectionId);
    });

    // Show/hide sections
    sections.forEach(section => {
      if (section.id === sectionId) {
        section.classList.remove('section-hidden');
        section.style.display = '';
      } else {
        section.classList.add('section-hidden');
        section.style.display = 'none';
      }
    });

    // Update path bar
    updatePathBar(sectionId);

    // Scroll to top
    if (contentScroll) {
      contentScroll.scrollTop = 0;
    }

    // Trigger section-specific animations
    if (sectionId === 'about') {
      triggerTypewriter();
    }
    if (sectionId === 'infrastructure') {
      animateMonitorBars();
    }

    // Close mobile sidebar
    if (sidebar && sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
    }

    currentSection = sectionId;
  }

  // === Path Bar Update ===
  const pathMap = {
    'about': '~/about',
    'weekly': '~/logs/weekly',
    'projects': '~/projects',
    'infrastructure': '~/infrastructure',
    'certs': '~/certs',
    'study': '~/usr/share/study'
  };

  function updatePathBar(sectionId) {
    if (!pathBar) return;
    const path = pathMap[sectionId] || '~/';
    const segments = path.split('/');
    let html = '<span class="text-gray">❯</span> ';
    html += segments.map((seg, i) => {
      if (i === 0) return `<span class="path-segment">${seg}</span>`;
      return `<span class="path-separator">/</span><span class="path-segment">${seg}</span>`;
    }).join('');
    pathBar.innerHTML = html;
  }

  // === Tree Item Click Handlers ===
  treeItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = item.dataset.section;
      if (sectionId) {
        navigateTo(sectionId);
      }
    });
  });

  // === Tab Click Handlers ===
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = tab.dataset.section;
      if (sectionId) {
        navigateTo(sectionId);
      }
    });
  });

  // === Mobile Menu Toggle ===
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  // Close sidebar on outside click (mobile)
  document.addEventListener('click', (e) => {
    if (sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    }
  });

  // === Typewriter Effect ===
  let typewriterRun = false;

  function triggerTypewriter() {
    const container = document.querySelector('#about .typewriter-multiline');
    if (!container || typewriterRun) return;
    typewriterRun = true;

    const lines = container.querySelectorAll('.line');
    lines.forEach((line, index) => {
      setTimeout(() => {
        line.classList.add('typed');
      }, index * 400);
    });
  }

  // === Monitor Bar Animations ===
  function animateMonitorBars() {
    monitorBars.forEach(bar => {
      const target = bar.dataset.value || '0';
      bar.style.width = '0%';
      setTimeout(() => {
        bar.style.width = target + '%';
      }, 200);
    });
  }

  // === Interactive Command Prompt ===
  if (commandInput) {
    const commandHistory = [];
    let historyIndex = -1;

    const commandMap = {
      'help': showHelp,
      'ls': listSections,
      'whoami': showWhoami,
      'clear': clearOutput,
      'neofetch': showNeofetch,
      'uptime': showUptime,
      'date': showDate,
    };

    commandInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = commandInput.value.trim().toLowerCase();
        if (cmd === '') return;

        // Add to history
        commandHistory.unshift(cmd);
        historyIndex = -1;

        // Check for navigation commands
        if (cmd.startsWith('cd ')) {
          const target = cmd.replace('cd ', '').replace('~/', '').replace('/', '');
          const sectionNames = Object.keys(pathMap);
          const match = sectionNames.find(s => s === target || pathMap[s].includes(target));
          if (match) {
            showCommandOutput(`<span class="text-green">→ Navigating to ${pathMap[match]}</span>`);
            commandInput.value = '';
            setTimeout(() => navigateTo(match), 300);
            return;
          } else {
            showCommandOutput(`<span class="text-red">bash: cd: ${target}: No such file or directory</span>`);
          }
        }
        // Check command map
        else if (commandMap[cmd]) {
          commandMap[cmd]();
        } else {
          showCommandOutput(`<span class="text-red">bash: ${cmd}: command not found.</span> Type '<span class="text-green">help</span>' for available commands.`);
        }

        commandInput.value = '';
      }

      // Command history navigation
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          commandInput.value = commandHistory[historyIndex];
        }
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          commandInput.value = commandHistory[historyIndex];
        } else {
          historyIndex = -1;
          commandInput.value = '';
        }
      }
    });
  }

  function showCommandOutput(text) {
    const outputArea = document.querySelector('.command-output');
    if (!outputArea) return;
    const line = document.createElement('div');
    line.className = 'prompt-line mt-1';
    line.innerHTML = `<span class="text-gray" style="font-size: 0.8rem;">${text}</span>`;
    outputArea.appendChild(line);
    outputArea.scrollTop = outputArea.scrollHeight;

    // Keep only last 10 outputs
    while (outputArea.children.length > 10) {
      outputArea.removeChild(outputArea.firstChild);
    }
  }

  function showHelp() {
    showCommandOutput(`<span class="text-amber">Available commands:</span><br>
      <span class="text-cyan">help</span> ─ Show this help<br>
      <span class="text-cyan">ls</span> ─ List all sections<br>
      <span class="text-cyan">cd &lt;section&gt;</span> ─ Navigate to a section<br>
      <span class="text-cyan">whoami</span> ─ About the developer<br>
      <span class="text-cyan">neofetch</span> ─ System info<br>
      <span class="text-cyan">uptime</span> ─ How long I've been coding<br>
      <span class="text-cyan">date</span> ─ Current date/time<br>
      <span class="text-cyan">clear</span> ─ Clear output`);
  }

  function listSections() {
    const dirs = Object.entries(pathMap).map(([key, path]) =>
      `  <span class="text-cyan">${path}/</span>`
    ).join('<br>');
    showCommandOutput(dirs);
  }

  function showWhoami() {
    showCommandOutput('<span class="text-green">sarthak</span> — Cloud & Network Infrastructure Developer');
  }

  function clearOutput() {
    const outputArea = document.querySelector('.command-output');
    if (outputArea) outputArea.innerHTML = '';
  }

  function showNeofetch() {
    showCommandOutput(`<pre style="color: var(--green-primary); margin: 0; font-size: 0.75rem; line-height: 1.6;">
   ╔══════════════════╗
   ║  sarthak@server  ║
   ╚══════════════════╝
   <span class="text-cyan">OS:</span>     <span class="text-white">Ubuntu 24.04 LTS</span>
   <span class="text-cyan">Shell:</span>  <span class="text-white">bash 5.2</span>
   <span class="text-cyan">Role:</span>   <span class="text-white">Cloud & Infra Dev</span>
   <span class="text-cyan">Uptime:</span> <span class="text-white">Always learning</span>
   <span class="text-cyan">Editor:</span> <span class="text-white">vim / vscode</span></pre>`);
  }

  function showUptime() {
    const now = new Date();
    const start = new Date('2024-01-01');
    const days = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    showCommandOutput(`<span class="text-green">up</span> ${days} days — coding since Jan 2024 ⚡`);
  }

  function showDate() {
    showCommandOutput(`<span class="text-amber">${new Date().toString()}</span>`);
  }

  // === Keyboard Navigation ===
  document.addEventListener('keydown', (e) => {
    // Ctrl+K to focus command input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      if (commandInput) commandInput.focus();
    }

    // Escape to close mobile sidebar
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
    }
  });

  // === Boot Sequence ===
  function runBootSequence() {
    const overlay = document.getElementById('boot-overlay');
    if (!overlay) {
      initializeApp();
      return;
    }

    const bootLog = overlay.querySelector('.boot-log');
    const bootLines = [
      { text: '<span style="color:#555">[    0.000000]</span> Initializing portfolio kernel...', delay: 0 },
      { text: '<span style="color:#555">[    0.124576]</span> Loading modules: <span class="text-cyan">design.ko</span>, <span class="text-cyan">animation.ko</span>', delay: 300 },
      { text: '<span style="color:#555">[    0.256112]</span> Mounting filesystem: <span class="text-amber">/home/sarthak/portfolio</span>', delay: 500 },
      { text: '<span style="color:#555">[    0.384210]</span> Starting network services... [  <span style="color:#00FF41">OK</span>  ]', delay: 700 },
      { text: '<span style="color:#555">[    0.512448]</span> Loading cloud infrastructure configs... [  <span style="color:#00FF41">OK</span>  ]', delay: 900 },
      { text: '<span style="color:#555">[    0.640892]</span> Establishing SSH tunnel... [  <span style="color:#00FF41">OK</span>  ]', delay: 1100 },
      { text: '<span style="color:#555">[    0.768320]</span> Portfolio services started successfully.', delay: 1300 },
      { text: '<span style="color:#555">[    0.896000]</span> <span style="color:#00FF41; font-weight:700;">System ready. Welcome, visitor. ⚡</span>', delay: 1500 },
    ];

    bootLines.forEach(({ text, delay }) => {
      setTimeout(() => {
        const line = document.createElement('div');
        line.innerHTML = text;
        line.style.opacity = '0';
        bootLog.appendChild(line);
        requestAnimationFrame(() => {
          line.style.transition = 'opacity 0.15s ease';
          line.style.opacity = '1';
        });
      }, delay);
    });

    setTimeout(() => {
      overlay.style.transition = 'opacity 0.5s ease';
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.remove();
        initializeApp();
      }, 500);
    }, 2200);
  }

  function initializeApp() {
    navigateTo('about');
  }

  // Start
  runBootSequence();
});
