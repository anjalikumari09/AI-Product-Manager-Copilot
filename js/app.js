/* ============================================================================
   App Router, Shell Chrome & Global Interactions
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};

(function () {
  const icon = function (n, c) { return window.PMCopilot.icon(n, c); };
  const store = window.PMCopilot.store;
  const ui = window.PMCopilot.ui;
  const esc = ui.escapeHtml;

  const NAV_ITEMS = [
    { section: 'Overview' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'upload', label: 'Upload Feedback', icon: 'upload' },
    { id: 'insights', label: 'Customer Insights', icon: 'insights' },
    { section: 'AI Agents' },
    { id: 'themes', label: 'Theme Analysis', icon: 'themes' },
    { id: 'features', label: 'Feature Discovery', icon: 'features' },
    { id: 'prioritization', label: 'Prioritization', icon: 'prioritization' },
    { id: 'human-review', label: 'Human Review', icon: 'review', badgeFn: function () { return store.getPendingReviewCount(); } },
    { id: 'prd', label: 'PRD Generator', icon: 'prd' },
    { section: 'Workspace' },
    { id: 'documents', label: 'Documents', icon: 'documents' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  const VALID_ROUTES = [
    'dashboard', 'upload', 'insights', 'themes', 'features',
    'prioritization', 'human-review', 'prd', 'documents', 'settings'
  ];

  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    nav.innerHTML = NAV_ITEMS.map(function (item) {
      if (item.section) {
        return '<div class="nav-section-label">' + esc(item.section) + '</div>';
      }
      const badgeVal = item.badgeFn ? item.badgeFn() : 0;
      const active = window.PMCopilot.currentRoute === item.id;
      return '<a href="#' + item.id + '" class="nav-item' + (active ? ' active' : '') + '" data-nav="' + item.id + '" title="' + esc(item.label) + '">' +
        icon(item.icon) +
        '<span class="nav-label">' + esc(item.label) + '</span>' +
        (badgeVal > 0 ? '<span class="nav-badge" data-badge="' + item.id + '">' + badgeVal + '</span>' : '') +
      '</a>';
    }).join('');
  }

  function updateSidebarBadges() {
    renderSidebar();
    updateNotifications();
  }

  function updateProjectHeader() {
    const proj = store.getActiveProject();
    if (!proj) return;
    const topName = document.getElementById('topbar-project-name');
    const sideName = document.getElementById('sidebar-project-name');
    if (topName) topName.textContent = proj.name;
    if (sideName) sideName.textContent = proj.shortName || proj.name;

    const menu = document.getElementById('project-menu');
    if (menu) {
      menu.innerHTML = store.state.projects.map(function (p) {
        const active = p.id === proj.id;
        return '<button type="button" class="dropdown-item' + (active ? ' active' : '') + '" data-switch-project="' + esc(p.id) + '">' +
          '<span class="project-dot" style="opacity:' + (active ? '1' : '0.35') + ';"></span>' +
          '<span><strong>' + esc(p.name) + '</strong><span class="dropdown-item-sub">' + esc(p.category) + ' · Updated ' + esc(p.updated) + '</span></span>' +
        '</button>';
      }).join('');
      menu.querySelectorAll('[data-switch-project]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          store.state.activeProjectId = btn.getAttribute('data-switch-project');
          store.save();
          closeAllDropdowns();
          updateProjectHeader();
          ui.toast('Project switched', 'Now viewing ' + store.getActiveProject().name + '.', 'info');
          renderRoute(window.PMCopilot.currentRoute);
        });
      });
    }
  }

  function updateUserHeader() {
    const u = store.state.user;
    const avatar = document.getElementById('topbar-avatar');
    const nameEl = document.getElementById('topbar-user-name');
    const roleEl = document.getElementById('topbar-user-role');
    if (avatar) avatar.textContent = u.initials || 'VR';
    if (nameEl) nameEl.textContent = u.name;
    if (roleEl) roleEl.textContent = u.role;

    const menu = document.getElementById('profile-menu');
    if (menu) {
      menu.innerHTML =
        '<div style="padding:10px 10px 8px;">' +
          '<div class="font-semibold" style="font-size:13.5px;">' + esc(u.name) + '</div>' +
          '<div class="text-sm text-muted" style="font-size:11.5px;">' + esc(u.email) + '</div>' +
        '</div>' +
        '<div class="dropdown-sep"></div>' +
        '<button type="button" class="dropdown-item" data-profile-nav="settings" data-tab="profile">' + icon('user') + ' Profile Settings</button>' +
        '<button type="button" class="dropdown-item" data-profile-nav="settings" data-tab="theme">' + icon('palette') + ' Theme Selection</button>' +
        '<button type="button" class="dropdown-item" data-profile-nav="documents">' + icon('documents') + ' Documents Library</button>' +
        '<div class="dropdown-sep"></div>' +
        '<button type="button" class="dropdown-item" id="menu-reset-demo" style="color:var(--neg-text);">' + icon('reset') + ' Reset Demo Data</button>';

      menu.querySelectorAll('[data-profile-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const tab = btn.getAttribute('data-tab');
          if (tab) store.ui.settingsTab = tab;
          closeAllDropdowns();
          navigate(btn.getAttribute('data-profile-nav'));
        });
      });
      document.getElementById('menu-reset-demo').addEventListener('click', function () {
        closeAllDropdowns();
        ui.confirmAction({
          title: 'Reset demo data?',
          message: 'Restore original sample reviews, themes, features, PRDs, and preferences?',
          confirmLabel: 'Reset Data',
          danger: true,
          onConfirm: function () {
            store.resetAll();
            store.applyTheme(store.state.settings.theme);
            updateAllChrome();
            navigate('dashboard');
            ui.toast('Demo data restored', 'Workspace has been reset to defaults.');
          }
        });
      });
    }
  }

  function updateNotifications() {
    const unread = store.getUnreadNotificationCount();
    const badge = document.getElementById('notification-badge');
    if (badge) {
      badge.textContent = unread;
      badge.classList.toggle('hidden', unread === 0);
    }

    const menu = document.getElementById('notifications-menu');
    if (!menu) return;
    menu.innerHTML =
      '<div class="notif-header">' +
        '<h4>Notifications</h4>' +
        '<button type="button" class="btn-link" id="mark-all-read">Mark all read</button>' +
      '</div>' +
      '<div class="notif-list">' +
        (store.state.notifications.length
          ? store.state.notifications.map(function (n) {
              return '<button type="button" class="notif-item' + (n.unread ? ' unread' : '') + '" data-notif-id="' + esc(n.id) + '">' +
                '<span class="notif-dot"></span>' +
                '<div>' +
                  '<div class="notif-title">' + esc(n.title) + '</div>' +
                  '<div class="notif-desc">' + esc(n.desc) + '</div>' +
                  '<div class="notif-time">' + esc(n.time) + '</div>' +
                '</div>' +
              '</button>';
            }).join('')
          : '<div class="search-empty">No notifications right now.</div>') +
      '</div>';

    const markAll = document.getElementById('mark-all-read');
    if (markAll) {
      markAll.addEventListener('click', function () {
        store.state.notifications.forEach(function (n) { n.unread = false; });
        store.save();
        updateNotifications();
      });
    }
    menu.querySelectorAll('[data-notif-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const n = store.state.notifications.find(function (x) { return x.id === btn.getAttribute('data-notif-id'); });
        if (n) {
          n.unread = false;
          store.save();
          updateNotifications();
          closeAllDropdowns();
          if (n.route) navigate(n.route);
        }
      });
    });
  }

  function updateAllChrome() {
    renderSidebar();
    updateProjectHeader();
    updateUserHeader();
    updateNotifications();
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu.open').forEach(function (m) { m.classList.remove('open'); });
    const sr = document.getElementById('global-search-results');
    if (sr) sr.classList.remove('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function renderRoute(route) {
    const clean = VALID_ROUTES.indexOf(route) !== -1 ? route : 'dashboard';
    window.PMCopilot.currentRoute = clean;
    renderSidebar();

    const main = document.getElementById('main-content');
    const viewFn = window.PMCopilot.views[clean];
    if (typeof viewFn === 'function') {
      viewFn(main);
    }
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    closeMobileSidebar();
  }

  function navigate(route) {
    const clean = VALID_ROUTES.indexOf(route) !== -1 ? route : 'dashboard';
    if (window.location.hash !== '#' + clean) {
      window.location.hash = clean;
    } else {
      renderRoute(clean);
    }
  }

  function setupGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const results = document.getElementById('global-search-results');
    if (!input || !results) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.classList.remove('open');
        results.innerHTML = '';
        return;
      }

      const s = store.state;
      const groups = [];

      const matchedFeatures = s.features.filter(function (f) {
        return f.name.toLowerCase().indexOf(q) !== -1 || f.category.toLowerCase().indexOf(q) !== -1;
      }).slice(0, 3);
      if (matchedFeatures.length) {
        groups.push({ title: 'Features', items: matchedFeatures.map(function (f) { return { title: f.name, sub: f.category + ' · ' + f.requests + ' requests', route: 'features' }; }) });
      }

      const matchedThemes = s.themes.filter(function (t) {
        return t.name.toLowerCase().indexOf(q) !== -1 || t.description.toLowerCase().indexOf(q) !== -1;
      }).slice(0, 3);
      if (matchedThemes.length) {
        groups.push({ title: 'Themes', items: matchedThemes.map(function (t) { return { title: t.name, sub: t.mentions + ' mentions · ' + t.sentiment, route: 'themes' }; }) });
      }

      const matchedReviews = s.reviews.filter(function (r) {
        return r.text.toLowerCase().indexOf(q) !== -1 || r.product.toLowerCase().indexOf(q) !== -1 || r.id.toLowerCase().indexOf(q) !== -1;
      }).slice(0, 3);
      if (matchedReviews.length) {
        groups.push({ title: 'Customer Reviews', items: matchedReviews.map(function (r) { return { title: r.id + ' — ' + r.product, sub: r.text.slice(0, 62) + '…', route: 'insights' }; }) });
      }

      const matchedPrds = s.prds.filter(function (p) {
        return p.productName.toLowerCase().indexOf(q) !== -1;
      }).slice(0, 2);
      if (matchedPrds.length) {
        groups.push({ title: 'PRDs', items: matchedPrds.map(function (p) { return { title: p.productName, sub: p.version + ' · ' + p.status, route: 'prd', prdId: p.id }; }) });
      }

      if (!groups.length) {
        results.innerHTML = '<div class="search-empty">No results for "<strong>' + esc(input.value) + '</strong>"</div>';
      } else {
        results.innerHTML = groups.map(function (g) {
          return '<div class="search-group-title">' + esc(g.title) + '</div>' +
            g.items.map(function (it) {
              return '<button type="button" class="search-result-item" data-sr-route="' + esc(it.route) + '"' + (it.prdId ? ' data-sr-prd="' + esc(it.prdId) + '"' : '') + '>' +
                '<span class="search-result-main">' +
                  '<span class="search-result-title">' + esc(it.title) + '</span>' +
                  '<span class="search-result-sub">' + esc(it.sub) + '</span>' +
                '</span>' +
                icon('chevronRight') +
              '</button>';
            }).join('');
        }).join('');

        results.querySelectorAll('[data-sr-route]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const prdId = btn.getAttribute('data-sr-prd');
            if (prdId) { store.ui.activePrdId = prdId; store.ui.prdDraft = null; }
            results.classList.remove('open');
            input.value = '';
            navigate(btn.getAttribute('data-sr-route'));
          });
        });
      }
      results.classList.add('open');
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', function () { if (input.value.trim()) runSearch(); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  function init() {
    // Hydrate static shell icons
    document.getElementById('mobile-menu-btn').innerHTML = icon('menu');
    document.getElementById('sidebar-close-mobile').innerHTML = icon('x');
    document.getElementById('collapse-icon').innerHTML = icon('chevronLeft');
    document.getElementById('project-chevron').innerHTML = icon('chevronDown');
    document.getElementById('global-search-icon').innerHTML = icon('search');
    document.getElementById('notifications-icon').innerHTML = icon('bell');
    document.getElementById('profile-chevron').innerHTML = icon('chevronDown');

    // Apply saved theme
    store.applyTheme(store.state.settings.theme);

    // Populate shell chrome
    updateAllChrome();

    // Sidebar collapse (desktop)
    document.getElementById('sidebar-collapse-btn').addEventListener('click', function () {
      document.getElementById('app').classList.toggle('sidebar-collapsed');
    });

    // Mobile drawer
    document.getElementById('mobile-menu-btn').addEventListener('click', function () {
      document.getElementById('sidebar').classList.add('mobile-open');
      document.getElementById('sidebar-backdrop').classList.add('open');
    });
    document.getElementById('sidebar-close-mobile').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    // Dropdown toggles
    function bindDropdown(btnId, menuId) {
      document.getElementById(btnId).addEventListener('click', function (e) {
        e.stopPropagation();
        const menu = document.getElementById(menuId);
        const wasOpen = menu.classList.contains('open');
        closeAllDropdowns();
        if (!wasOpen) menu.classList.add('open');
      });
    }
    bindDropdown('project-switcher-btn', 'project-menu');
    bindDropdown('notifications-btn', 'notifications-menu');
    bindDropdown('profile-btn', 'profile-menu');

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.dropdown-menu') && !e.target.closest('.global-search')) {
        closeAllDropdowns();
      }
    });

    // Delegated navigation clicks across entire app
    document.addEventListener('click', function (e) {
      const navTarget = e.target.closest('[data-nav]');
      if (!navTarget) return;
      const route = navTarget.getAttribute('data-nav');
      if (route) {
        e.preventDefault();
        navigate(route);
      }
    });

    // Global search
    setupGlobalSearch();

    // Hash routing
    window.addEventListener('hashchange', function () {
      const hashRoute = window.location.hash.replace(/^#/, '') || 'dashboard';
      renderRoute(hashRoute);
    });

    const initialRoute = window.location.hash.replace(/^#/, '') || 'dashboard';
    renderRoute(initialRoute);
  }

  window.PMCopilot.navigate = navigate;
  window.PMCopilot.updateSidebarBadges = updateSidebarBadges;
  window.PMCopilot.updateProjectHeader = updateProjectHeader;
  window.PMCopilot.updateUserHeader = updateUserHeader;
  window.PMCopilot.updateAllChrome = updateAllChrome;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
