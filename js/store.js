/* ============================================================================
   Frontend State Store with localStorage Persistence
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};

(function () {
  const STORAGE_KEY = 'pm_copilot_state_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadInitialState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.reviews && parsed.features && parsed.prds) {
          return Object.assign(clone(window.PMCopilot.INITIAL_DATA), parsed);
        }
      }
    } catch (e) {
      console.warn('Could not load saved workspace state:', e);
    }
    return clone(window.PMCopilot.INITIAL_DATA);
  }

  const state = loadInitialState();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save workspace state:', e);
    }
  }

  function computePriorityScore(item) {
    const impact = Number(item.impact) || 0;
    const value = Number(item.businessValue) || 0;
    const effortScore = Number(item.effortScore) || 5; // 1 (lowest effort) to 10 (highest effort)
    const raw = (impact * 0.45) + (value * 0.40) + ((10 - effortScore) * 0.15);
    return Math.round(raw * 10) / 10;
  }

  function getPriorityTier(score) {
    if (score >= 7.6) return 'High';
    if (score >= 6.0) return 'Medium';
    return 'Low';
  }

  function formatPrdAsMarkdown(prd) {
    const bullets = function (str) {
      return (str || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
        return l.startsWith('-') ? l : '- ' + l;
      }).join('\n');
    };
    return [
      '# ' + prd.productName,
      '',
      '**Version:** ' + (prd.version || 'v1.0') + '  ',
      '**Priority:** ' + (prd.priority || 'High') + '  ',
      '**Status:** ' + (prd.status || 'Draft') + '  ',
      '**Last Updated:** ' + (prd.updated || new Date().toISOString().slice(0, 10)),
      '',
      '## 1. Product Overview',
      prd.overview || '',
      '',
      '## 2. Problem Statement',
      prd.problemStatement || '',
      '',
      '## 3. Target Users',
      prd.targetUsers || '',
      '',
      '## 4. Business Objectives',
      bullets(prd.businessObjectives),
      '',
      '## 5. Functional Requirements',
      bullets(prd.functionalRequirements),
      '',
      '## 6. Non-Functional Requirements',
      bullets(prd.nonFunctionalRequirements),
      '',
      '## 7. User Stories',
      bullets(prd.userStories),
      '',
      '## 8. Acceptance Criteria',
      bullets(prd.acceptanceCriteria),
      '',
      '## 9. Success Metrics',
      bullets(prd.successMetrics)
    ].join('\n');
  }

  function addActivity(text, tone, route) {
    state.activity.unshift({
      id: 'act-' + Date.now(),
      text: text,
      time: 'Just now',
      tone: tone || 'forest',
      route: route || 'dashboard'
    });
    if (state.activity.length > 20) state.activity.pop();
  }

  function getActiveProject() {
    return state.projects.find(function (p) { return p.id === state.activeProjectId; }) || state.projects[0];
  }

  function getSentimentCounts() {
    let positive = 0, negative = 0, neutral = 0;
    state.reviews.forEach(function (r) {
      if (r.sentiment === 'Positive') positive++;
      else if (r.sentiment === 'Negative') negative++;
      else neutral++;
    });
    return { total: state.reviews.length, positive: positive, negative: negative, neutral: neutral };
  }

  function getPendingReviewCount() {
    return state.reviewQueue.filter(function (i) { return i.status === 'Pending'; }).length;
  }

  function getUnreadNotificationCount() {
    return state.notifications.filter(function (n) { return n.unread; }).length;
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = clone(window.PMCopilot.INITIAL_DATA);
    Object.keys(state).forEach(function (k) { delete state[k]; });
    Object.assign(state, fresh);
    save();
  }

  function applyTheme(themeId) {
    const html = document.documentElement;
    if (!themeId || themeId === 'forest-sage') {
      html.removeAttribute('data-theme');
    } else {
      html.setAttribute('data-theme', themeId);
    }
  }

  window.PMCopilot.store = {
    state: state,
    save: save,
    resetAll: resetAll,
    applyTheme: applyTheme,
    addActivity: addActivity,
    getActiveProject: getActiveProject,
    getSentimentCounts: getSentimentCounts,
    getPendingReviewCount: getPendingReviewCount,
    getUnreadNotificationCount: getUnreadNotificationCount,
    computePriorityScore: computePriorityScore,
    getPriorityTier: getPriorityTier,
    formatPrdAsMarkdown: formatPrdAsMarkdown,
    ui: {
      activePrdId: state.prds[0] ? state.prds[0].id : null,
      prdDraft: null,
      themeViewMode: 'cards',
      reviewBanner: null,
      settingsTab: 'profile'
    }
  };
})();
