/* ============================================================================
   AI & Workspace Views (6–10): Prioritization, Human Review, PRD Generator,
   Documents, Settings
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};
window.PMCopilot.views = window.PMCopilot.views || {};

(function () {
  const icon = function (n, c) { return window.PMCopilot.icon(n, c); };
  const store = window.PMCopilot.store;
  const ui = window.PMCopilot.ui;
  const esc = ui.escapeHtml;

  const local = {
    prioSearch: '',
    prioFilter: 'All',
    prioSortKey: 'score',
    prioSortDir: 'desc',
    reviewStatusTab: 'All',
    reviewTypeFilter: 'All',
    docSearch: '',
    docCategory: 'All',
    docStatus: 'All',
    prdMobileTab: 'form'
  };

  /* --------------------------------------------------------------------------
     6. PRIORITIZATION (Prioritization Agent)
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.prioritization = function (container) {
    const s = store.state;
    const enriched = s.features.map(function (f) {
      const score = store.computePriorityScore(f);
      return Object.assign({}, f, { score: score, priority: store.getPriorityTier(score) });
    });

    const highCount = enriched.filter(function (x) { return x.priority === 'High'; }).length;
    const medCount = enriched.filter(function (x) { return x.priority === 'Medium'; }).length;
    const lowCount = enriched.filter(function (x) { return x.priority === 'Low'; }).length;
    const avgScore = enriched.length
      ? (enriched.reduce(function (a, b) { return a + b.score; }, 0) / enriched.length).toFixed(1)
      : '0.0';

    const filtered = enriched.filter(function (f) {
      const q = local.prioSearch.trim().toLowerCase();
      const mQ = !q || f.name.toLowerCase().indexOf(q) !== -1 || (f.reason || '').toLowerCase().indexOf(q) !== -1;
      const mP = local.prioFilter === 'All' || f.priority === local.prioFilter;
      return mQ && mP;
    }).sort(function (a, b) {
      const dir = local.prioSortDir === 'asc' ? 1 : -1;
      const k = local.prioSortKey;
      if (k === 'name') return a.name.localeCompare(b.name) * dir;
      if (k === 'effort') return (a.effortScore - b.effortScore) * dir;
      return ((Number(a[k]) || 0) - (Number(b[k]) || 0)) * dir;
    });

    function sortTh(key, label) {
      const active = local.prioSortKey === key;
      return '<th class="sortable" data-sort-key="' + key + '">' + esc(label) +
        '<span class="sort-indicator' + (active ? ' active' : '') + '">' + icon('arrowUpDown') + '</span></th>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('sparkles') + ' Prioritization Agent</span>' +
          '<h1 class="page-title">Feature Prioritization</h1>' +
          '<p class="page-subtitle">Transparent scoring based on Customer Impact (45%), Business Value (40%), and Implementation Effort (15% inverted). Click any row to fine-tune scores.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-export-prio">' + icon('download') + ' Export Matrix CSV</button>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">High Priority</span><span class="kpi-icon neg">' + icon('flame') + '</span></div><div class="kpi-value">' + highCount + '</div><div class="kpi-meta">Score ≥ 7.6 · Build next</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Medium Priority</span><span class="kpi-icon warn">' + icon('prioritization') + '</span></div><div class="kpi-value">' + medCount + '</div><div class="kpi-meta">Score 6.0 – 7.5 · Plan Q1/Q2</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Low Priority</span><span class="kpi-icon neu">' + icon('info') + '</span></div><div class="kpi-value">' + lowCount + '</div><div class="kpi-meta">Score &lt; 6.0 · Backlog</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Average Priority Score</span><span class="kpi-icon">' + icon('trendingUp') + '</span></div><div class="kpi-value">' + avgScore + '</div><div class="kpi-meta">Out of 10.0 across ' + enriched.length + ' items</div></div>' +
      '</div>' +

      '<section class="card">' +
        '<div class="card-header">' +
          '<div class="toolbar-group">' +
            '<div class="input-wrap">' + icon('search') + '<input type="text" class="input input-with-icon" id="prio-search" placeholder="Search feature or reason..." value="' + esc(local.prioSearch) + '" /></div>' +
            '<div class="tabs">' +
              ['All', 'High', 'Medium', 'Low'].map(function (lv) {
                return '<button type="button" class="tab-btn' + (local.prioFilter === lv ? ' active' : '') + '" data-prio-filter="' + lv + '">' + lv + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<span class="text-sm text-muted">Click column headers to sort</span>' +
        '</div>' +

        (filtered.length
          ? '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr>' +
                sortTh('name', 'Feature Name') +
                sortTh('impact', 'Impact') +
                sortTh('businessValue', 'Business Value') +
                sortTh('effort', 'Effort') +
                sortTh('score', 'Score') +
                '<th>Priority</th>' +
                '<th>Reason for Prioritization</th>' +
                '<th style="text-align:right;">Action</th>' +
              '</tr></thead>' +
              '<tbody>' +
                filtered.map(function (f) {
                  const effCls = f.effort === 'Low' ? 'low-effort' : f.effort === 'High' ? 'high' : 'medium-effort';
                  return '<tr class="clickable" data-prio-id="' + esc(f.id) + '">' +
                    '<td style="min-width:200px;"><div class="cell-primary">' + esc(f.name) + '</div><div class="cell-sub">' + esc(f.category) + ' · ' + f.requests + ' requests</div></td>' +
                    '<td><div class="score-cell"><span class="score-num">' + Number(f.impact).toFixed(1) + '</span><div class="progress-bar" style="width:60px;"><div class="progress-fill" style="width:' + (f.impact * 10) + '%"></div></div></div></td>' +
                    '<td><div class="score-cell"><span class="score-num">' + Number(f.businessValue).toFixed(1) + '</span><div class="progress-bar" style="width:60px;"><div class="progress-fill sage" style="width:' + (f.businessValue * 10) + '%"></div></div></div></td>' +
                    '<td>' + ui.badge(f.effort, effCls, false) + '</td>' +
                    '<td><span class="priority-score-pill">' + f.score.toFixed(1) + '</span></td>' +
                    '<td>' + ui.priorityBadge(f.priority) + '</td>' +
                    '<td style="max-width:280px;font-size:12.5px;color:var(--text-secondary);">' + esc(f.reason || '—') + '</td>' +
                    '<td style="text-align:right;"><button type="button" class="btn btn-secondary btn-sm" data-adjust-prio="' + esc(f.id) + '">Adjust</button></td>' +
                  '</tr>';
                }).join('') +
              '</tbody></table></div>'
          : ui.emptyState('prioritization', 'No features match your filters', 'Try switching priority tab or clearing your search.')
        ) +
      '</section>';

    const pSearch = document.getElementById('prio-search');
    pSearch.addEventListener('input', function () {
      local.prioSearch = pSearch.value;
      const pos = pSearch.selectionStart;
      window.PMCopilot.views.prioritization(container);
      const next = document.getElementById('prio-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    container.querySelectorAll('[data-prio-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        local.prioFilter = btn.getAttribute('data-prio-filter');
        window.PMCopilot.views.prioritization(container);
      });
    });
    container.querySelectorAll('[data-sort-key]').forEach(function (th) {
      th.addEventListener('click', function () {
        const key = th.getAttribute('data-sort-key');
        if (local.prioSortKey === key) local.prioSortDir = local.prioSortDir === 'asc' ? 'desc' : 'asc';
        else { local.prioSortKey = key; local.prioSortDir = key === 'name' || key === 'effort' ? 'asc' : 'desc'; }
        window.PMCopilot.views.prioritization(container);
      });
    });
    document.getElementById('btn-export-prio').addEventListener('click', function () {
      const header = 'feature_name,category,impact,business_value,effort,priority_score,final_priority,reason';
      const rows = filtered.map(function (f) {
        return ['"' + f.name.replace(/"/g, '""') + '"', f.category, f.impact, f.businessValue, f.effort, f.score, f.priority, '"' + (f.reason || '').replace(/"/g, '""') + '"'].join(',');
      });
      ui.downloadFile('feature_prioritization_matrix.csv', [header].concat(rows).join('\n'), 'text/csv;charset=utf-8');
      ui.toast('Prioritization CSV exported', filtered.length + ' ranked features downloaded.');
    });

    function openAdjustModal(id) {
      const f = s.features.find(function (x) { return x.id === id; });
      if (!f) return;
      ui.openModal({
        title: 'Adjust Priority — ' + f.name,
        subtitle: 'Fine-tune scoring criteria to recalculate the final priority tier live.',
        bodyHtml:
          '<div class="form-grid">' +
            '<div class="form-field">' +
              '<label class="form-label" for="adj-impact">Customer Impact (1–10): <strong id="adj-impact-val">' + f.impact + '</strong></label>' +
              '<input id="adj-impact" type="range" min="1" max="10" step="0.1" value="' + f.impact + '" />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="adj-val">Business Value (1–10): <strong id="adj-val-val">' + f.businessValue + '</strong></label>' +
              '<input id="adj-val" type="range" min="1" max="10" step="0.1" value="' + f.businessValue + '" />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="adj-effort">Implementation Effort</label>' +
              '<select id="adj-effort" class="select">' +
                ['Low', 'Medium', 'High'].map(function (lv) { return '<option' + (f.effort === lv ? ' selected' : '') + '>' + lv + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label">Computed Preview</label>' +
              '<div class="flex items-center gap-2" style="height:36px;" id="adj-preview"></div>' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="adj-reason">Reason for Prioritization</label>' +
              '<textarea id="adj-reason" class="textarea">' + esc(f.reason || '') + '</textarea>' +
            '</div>' +
          '</div>',
        footerHtml:
          '<button type="button" class="btn btn-sage" id="adj-to-prd">' + icon('prd') + ' Open in PRD Generator</button>' +
          '<button type="button" class="btn btn-secondary" id="adj-cancel">Cancel</button>' +
          '<button type="button" class="btn btn-primary" id="adj-save">Save Score</button>',
        onMount: function () {
          function refreshPreview() {
            const imp = Number(document.getElementById('adj-impact').value);
            const val = Number(document.getElementById('adj-val').value);
            const eff = document.getElementById('adj-effort').value;
            const effScore = eff === 'Low' ? 2 : eff === 'High' ? 8 : 5;
            document.getElementById('adj-impact-val').textContent = imp.toFixed(1);
            document.getElementById('adj-val-val').textContent = val.toFixed(1);
            const sc = store.computePriorityScore({ impact: imp, businessValue: val, effortScore: effScore });
            document.getElementById('adj-preview').innerHTML =
              '<span class="priority-score-pill">' + sc.toFixed(1) + '</span>' + ui.priorityBadge(store.getPriorityTier(sc));
          }
          refreshPreview();
          document.getElementById('adj-impact').addEventListener('input', refreshPreview);
          document.getElementById('adj-val').addEventListener('input', refreshPreview);
          document.getElementById('adj-effort').addEventListener('change', refreshPreview);
          document.getElementById('adj-cancel').addEventListener('click', ui.closeModal);
          document.getElementById('adj-save').addEventListener('click', function () {
            f.impact = Number(document.getElementById('adj-impact').value);
            f.businessValue = Number(document.getElementById('adj-val').value);
            f.effort = document.getElementById('adj-effort').value;
            f.effortScore = f.effort === 'Low' ? 2 : f.effort === 'High' ? 8 : 5;
            f.reason = document.getElementById('adj-reason').value.trim();
            store.addActivity('Adjusted priority score for "' + f.name + '"', 'sage', 'prioritization');
            store.save();
            ui.closeModal();
            ui.toast('Priority updated', f.name + ' recalculated to ' + store.computePriorityScore(f).toFixed(1) + '.');
            window.PMCopilot.views.prioritization(container);
          });
          document.getElementById('adj-to-prd').addEventListener('click', function () {
            const sc = store.computePriorityScore(f);
            store.ui.prdDraft = {
              productName: f.name,
              version: 'v1.0',
              status: 'Draft',
              priority: store.getPriorityTier(sc),
              updated: new Date().toISOString().slice(0, 10),
              overview: f.description,
              problemStatement: 'Prioritized at score ' + sc.toFixed(1) + '/10 due to: ' + (f.problems || []).join(', '),
              targetUsers: 'ShopEase customers impacted by ' + f.category.toLowerCase() + '.',
              businessObjectives: '- ' + (f.reason || 'Improve customer experience and conversion.'),
              functionalRequirements: '',
              nonFunctionalRequirements: '',
              userStories: '',
              acceptanceCriteria: '',
              successMetrics: ''
            };
            ui.closeModal();
            window.PMCopilot.navigate('prd');
          });
        }
      });
    }

    container.querySelectorAll('[data-prio-id]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openAdjustModal(tr.getAttribute('data-prio-id'));
      });
    });
    container.querySelectorAll('[data-adjust-prio]').forEach(function (btn) {
      btn.addEventListener('click', function () { openAdjustModal(btn.getAttribute('data-adjust-prio')); });
    });
  };

  /* --------------------------------------------------------------------------
     7. HUMAN REVIEW
     -------------------------------------------------------------------------- */
  window.PMCopilot.views['human-review'] = function (container) {
    const s = store.state;
    const total = s.reviewQueue.length;
    const reviewed = s.reviewQueue.filter(function (i) { return i.status !== 'Pending'; }).length;
    const pendingCount = s.reviewQueue.filter(function (i) { return i.status === 'Pending'; }).length;
    const approvedCount = s.reviewQueue.filter(function (i) { return i.status === 'Approved'; }).length;
    const modifiedCount = s.reviewQueue.filter(function (i) { return i.status === 'Modified'; }).length;
    const rejectedCount = s.reviewQueue.filter(function (i) { return i.status === 'Rejected'; }).length;
    const pct = total ? Math.round((reviewed / total) * 100) : 0;

    const filtered = s.reviewQueue.filter(function (i) {
      const mS = local.reviewStatusTab === 'All' || i.status === local.reviewStatusTab;
      const mT = local.reviewTypeFilter === 'All' || i.type === local.reviewTypeFilter;
      return mS && mT;
    });

    const bannerHtml = store.ui.reviewBanner
      ? '<div class="callout-banner">' +
          '<div class="callout-banner-main">' + icon('checkCircle') + '<span>' + esc(store.ui.reviewBanner) + '</span></div>' +
          '<button type="button" class="icon-btn" id="dismiss-review-banner" aria-label="Dismiss">' + icon('x') + '</button>' +
        '</div>'
      : '';

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('review') + ' Human-in-the-Loop Approval</span>' +
          '<h1 class="page-title">Human Review</h1>' +
          '<p class="page-subtitle">Review AI-generated problems, themes, features, and priorities before approving them into your product roadmap and PRDs.</p>' +
        '</div>' +
      '</div>' +

      bannerHtml +

      '<div class="card review-progress-card">' +
        '<div class="review-progress-main">' +
          '<div class="flex justify-between mb-2" style="margin-bottom:6px;">' +
            '<span class="font-semibold">Review Progress</span>' +
            '<span class="text-sm text-muted"><strong>' + reviewed + '</strong> of ' + total + ' items reviewed (' + pct + '%)</span>' +
          '</div>' +
          '<div class="progress-bar" style="height:9px;"><div class="progress-fill pos" style="width:' + pct + '%"></div></div>' +
        '</div>' +
        '<div class="flex gap-2" style="flex-wrap:wrap;">' +
          ui.badge(pendingCount + ' Pending', 'pending', true) +
          ui.badge(approvedCount + ' Approved', 'approved', true) +
          ui.badge(modifiedCount + ' Modified', 'modified', true) +
          ui.badge(rejectedCount + ' Rejected', 'rejected', true) +
        '</div>' +
      '</div>' +

      '<div class="toolbar">' +
        '<div class="tabs">' +
          [
            ['All', total],
            ['Pending', pendingCount],
            ['Approved', approvedCount],
            ['Modified', modifiedCount],
            ['Rejected', rejectedCount]
          ].map(function (t) {
            return '<button type="button" class="tab-btn' + (local.reviewStatusTab === t[0] ? ' active' : '') + '" data-hr-tab="' + t[0] + '">' + t[0] + ' <span class="tab-count">' + t[1] + '</span></button>';
          }).join('') +
        '</div>' +
        '<select class="select" id="hr-type-filter">' +
          ['All', 'Problem', 'Theme', 'Feature', 'Priority'].map(function (t) {
            return '<option value="' + t + '"' + (local.reviewTypeFilter === t ? ' selected' : '') + '>' + (t === 'All' ? 'All Finding Types' : t) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +

      (filtered.length
        ? '<div class="review-cards-list">' + filtered.map(function (item) {
            return '<article class="card review-card">' +
              '<div class="review-card-header">' +
                '<div style="flex:1;min-width:240px;">' +
                  '<div class="review-card-badges">' +
                    '<span class="badge badge-neutral">' + esc(item.type) + '</span>' +
                    ui.statusBadge(item.status) +
                    ui.priorityBadge(item.suggestedPriority) +
                    '<span class="badge badge-sage">AI Confidence: ' + item.confidence + '%</span>' +
                  '</div>' +
                  '<h3 class="review-card-title">' + esc(item.title) + '</h3>' +
                '</div>' +
              '</div>' +
              '<p class="review-card-desc">' + esc(item.description) + '</p>' +
              '<div class="review-supporting">' +
                '<div class="review-supporting-label">Supporting Customer Feedback</div>' +
                '<p class="text-sm" style="color:var(--text-primary);line-height:1.5;">' + esc(item.evidence) + '</p>' +
              '</div>' +
              ((item.comments && item.comments.length)
                ? '<div class="flex" style="flex-direction:column;gap:6px;">' + item.comments.map(function (c) {
                    return '<div class="review-comments-box"><strong>' + esc(c.author) + '</strong> · <span class="text-muted">' + esc(c.time) + '</span> — ' + esc(c.text) + '</div>';
                  }).join('') + '</div>'
                : '') +
              '<div class="review-actions-bar">' +
                '<div class="review-actions-left">' +
                  '<button type="button" class="btn btn-success btn-sm" data-hr-approve="' + esc(item.id) + '">' + icon('check') + ' Approve</button>' +
                  '<button type="button" class="btn btn-danger btn-sm" data-hr-reject="' + esc(item.id) + '">' + icon('x') + ' Reject</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-hr-edit="' + esc(item.id) + '">' + icon('edit') + ' Edit</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-hr-comment="' + esc(item.id) + '">' + icon('messageSquare') + ' Add Comment</button>' +
                '</div>' +
                '<div class="flex items-center gap-2">' +
                  '<label class="text-sm text-muted" for="hr-prio-' + esc(item.id) + '">Priority:</label>' +
                  '<select class="select" style="height:32px;font-size:12px;" id="hr-prio-' + esc(item.id) + '" data-hr-priority="' + esc(item.id) + '">' +
                    ['High', 'Medium', 'Low'].map(function (p) { return '<option' + (item.suggestedPriority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
            '</article>';
          }).join('') + '</div>'
        : '<div class="card">' + ui.emptyState('review', 'No items in this view', 'Switch status tabs or finding type filter to view other AI recommendations.') + '</div>'
      );

    function finishAction(message) {
      store.ui.reviewBanner = message;
      store.save();
      window.PMCopilot.updateSidebarBadges();
      window.PMCopilot.views['human-review'](container);
    }

    const dismiss = document.getElementById('dismiss-review-banner');
    if (dismiss) {
      dismiss.addEventListener('click', function () {
        store.ui.reviewBanner = null;
        window.PMCopilot.views['human-review'](container);
      });
    }

    container.querySelectorAll('[data-hr-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        local.reviewStatusTab = btn.getAttribute('data-hr-tab');
        window.PMCopilot.views['human-review'](container);
      });
    });
    document.getElementById('hr-type-filter').addEventListener('change', function (e) {
      local.reviewTypeFilter = e.target.value;
      window.PMCopilot.views['human-review'](container);
    });

    container.querySelectorAll('[data-hr-approve]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = s.reviewQueue.find(function (x) { return x.id === btn.getAttribute('data-hr-approve'); });
        if (!item) return;
        item.status = 'Approved';
        store.addActivity('Approved "' + item.title + '" in Human Review', 'forest', 'human-review');
        ui.toast('Approved', '"' + item.title + '" is now Approved.');
        finishAction('Approved "' + item.title + '". It is ready for roadmap planning and PRD generation.');
      });
    });

    container.querySelectorAll('[data-hr-reject]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = s.reviewQueue.find(function (x) { return x.id === btn.getAttribute('data-hr-reject'); });
        if (!item) return;
        ui.openModal({
          title: 'Reject AI Finding',
          subtitle: item.title,
          size: 'sm',
          bodyHtml:
            '<div class="form-field">' +
              '<label class="form-label" for="hr-rej-reason">Reason / Comment (optional)</label>' +
              '<textarea id="hr-rej-reason" class="textarea" placeholder="Explain why this AI recommendation should be rejected..."></textarea>' +
            '</div>',
          footerHtml:
            '<button type="button" class="btn btn-secondary" id="hr-rej-cancel">Cancel</button>' +
            '<button type="button" class="btn btn-danger" id="hr-rej-confirm">Confirm Reject</button>',
          onMount: function () {
            document.getElementById('hr-rej-cancel').addEventListener('click', ui.closeModal);
            document.getElementById('hr-rej-confirm').addEventListener('click', function () {
              const reason = document.getElementById('hr-rej-reason').value.trim();
              item.status = 'Rejected';
              if (reason) {
                item.comments = item.comments || [];
                item.comments.push({ author: s.user.name, text: 'Rejected: ' + reason, time: 'Just now' });
              }
              store.addActivity('Rejected "' + item.title + '" in Human Review', 'warn', 'human-review');
              ui.closeModal();
              ui.toast('Rejected', '"' + item.title + '" marked as Rejected.');
              finishAction('Rejected "' + item.title + '". Feedback recorded in review notes.');
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-hr-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = s.reviewQueue.find(function (x) { return x.id === btn.getAttribute('data-hr-edit'); });
        if (!item) return;
        ui.openModal({
          title: 'Edit AI Finding',
          subtitle: 'Editing marks this item as Modified.',
          bodyHtml:
            '<div class="form-grid">' +
              '<div class="form-field full"><label class="form-label" for="hre-title">Title</label><input id="hre-title" class="input" value="' + esc(item.title) + '" /></div>' +
              '<div class="form-field full"><label class="form-label" for="hre-desc">Description</label><textarea id="hre-desc" class="textarea">' + esc(item.description) + '</textarea></div>' +
              '<div class="form-field"><label class="form-label" for="hre-prio">Suggested Priority</label><select id="hre-prio" class="select">' +
                ['High', 'Medium', 'Low'].map(function (p) { return '<option' + (item.suggestedPriority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
              '</select></div>' +
            '</div>',
          footerHtml:
            '<button type="button" class="btn btn-secondary" id="hre-cancel">Cancel</button>' +
            '<button type="button" class="btn btn-primary" id="hre-save">Save Modification</button>',
          onMount: function () {
            document.getElementById('hre-cancel').addEventListener('click', ui.closeModal);
            document.getElementById('hre-save').addEventListener('click', function () {
              const title = document.getElementById('hre-title').value.trim();
              if (!title) return;
              item.title = title;
              item.description = document.getElementById('hre-desc').value.trim();
              item.suggestedPriority = document.getElementById('hre-prio').value;
              item.status = 'Modified';
              store.addActivity('Modified "' + item.title + '" in Human Review', 'sage', 'human-review');
              ui.closeModal();
              ui.toast('Changes saved', '"' + item.title + '" status changed to Modified.');
              finishAction('Updated "' + item.title + '" and marked status as Modified.');
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-hr-comment]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = s.reviewQueue.find(function (x) { return x.id === btn.getAttribute('data-hr-comment'); });
        if (!item) return;
        ui.openModal({
          title: 'Add PM Comment',
          subtitle: item.title,
          size: 'sm',
          bodyHtml: '<div class="form-field"><label class="form-label" for="hrc-text">Comment</label><textarea id="hrc-text" class="textarea" placeholder="Add context, engineering constraints, or follow-up questions..."></textarea></div>',
          footerHtml:
            '<button type="button" class="btn btn-secondary" id="hrc-cancel">Cancel</button>' +
            '<button type="button" class="btn btn-primary" id="hrc-save">Post Comment</button>',
          onMount: function () {
            document.getElementById('hrc-cancel').addEventListener('click', ui.closeModal);
            document.getElementById('hrc-save').addEventListener('click', function () {
              const text = document.getElementById('hrc-text').value.trim();
              if (!text) return;
              item.comments = item.comments || [];
              item.comments.push({ author: s.user.name, text: text, time: 'Just now' });
              ui.closeModal();
              ui.toast('Comment added', 'Your note was attached to this review item.');
              finishAction('Added comment to "' + item.title + '".');
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-hr-priority]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const item = s.reviewQueue.find(function (x) { return x.id === sel.getAttribute('data-hr-priority'); });
        if (!item) return;
        item.suggestedPriority = sel.value;
        item.status = 'Modified';
        ui.toast('Priority changed', '"' + item.title + '" updated to ' + sel.value + ' priority.');
        finishAction('Changed priority of "' + item.title + '" to ' + sel.value + ' (status set to Modified).');
      });
    });
  };

  /* --------------------------------------------------------------------------
     8. PRD GENERATOR (PRD Generation Agent)
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.prd = function (container) {
    const s = store.state;
    const activePrd = store.ui.prdDraft || s.prds.find(function (p) { return p.id === store.ui.activePrdId; }) || s.prds[0];
    const current = activePrd || {
      id: 'prd-new',
      productName: '',
      version: 'v1.0',
      status: 'Draft',
      priority: 'High',
      updated: new Date().toISOString().slice(0, 10),
      overview: '', problemStatement: '', targetUsers: '', businessObjectives: '',
      functionalRequirements: '', nonFunctionalRequirements: '', userStories: '',
      acceptanceCriteria: '', successMetrics: ''
    };

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('sparkles') + ' PRD Generation Agent</span>' +
          '<h1 class="page-title">PRD Generator</h1>' +
          '<p class="page-subtitle">Turn customer feedback and prioritized features into structured, executive-ready Product Requirements Documents.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<select class="select" id="prd-load-select" aria-label="Load saved PRD">' +
            '<option value="">+ New Blank PRD</option>' +
            s.prds.map(function (p) {
              return '<option value="' + esc(p.id) + '"' + (!store.ui.prdDraft && current.id === p.id ? ' selected' : '') + '>' + esc(p.productName) + ' (' + esc(p.version) + ')</option>';
            }).join('') +
          '</select>' +
        '</div>' +
      '</div>' +

      '<div class="prd-layout">' +
        '<!-- Left Form Editor -->' +
        '<section class="card prd-form-card">' +
          '<div class="card-header">' +
            '<div><h2 class="card-title">PRD Input Specification</h2><p class="card-subtitle">Edit details and click Generate PRD to refresh the preview</p></div>' +
          '</div>' +
          '<div class="prd-form-scroll">' +
            '<form id="prd-form" class="form-grid">' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-name">Product Name <span class="req">*</span></label>' +
                '<input id="prd-name" class="input" value="' + esc(current.productName) + '" placeholder="e.g., ShopEase One-Tap Checkout" />' +
                '<span class="form-error" id="prd-name-err"></span>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="prd-priority">Priority</label>' +
                '<select id="prd-priority" class="select">' +
                  ['High', 'Medium', 'Low'].map(function (p) { return '<option' + (current.priority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') +
                '</select>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="prd-version">Version</label>' +
                '<input id="prd-version" class="input" value="' + esc(current.version || 'v1.0') + '" />' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-overview">Product Overview <span class="req">*</span></label>' +
                '<textarea id="prd-overview" class="textarea" rows="3">' + esc(current.overview) + '</textarea>' +
                '<span class="form-error" id="prd-overview-err"></span>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-problem">Problem Statement <span class="req">*</span></label>' +
                '<textarea id="prd-problem" class="textarea" rows="3">' + esc(current.problemStatement) + '</textarea>' +
                '<span class="form-error" id="prd-problem-err"></span>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-users">Target Users</label>' +
                '<textarea id="prd-users" class="textarea" rows="2">' + esc(current.targetUsers) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-objectives">Business Objectives (one per line)</label>' +
                '<textarea id="prd-objectives" class="textarea" rows="3">' + esc(current.businessObjectives) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-fr">Functional Requirements (one per line)</label>' +
                '<textarea id="prd-fr" class="textarea" rows="4">' + esc(current.functionalRequirements) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-nfr">Non-Functional Requirements (one per line)</label>' +
                '<textarea id="prd-nfr" class="textarea" rows="3">' + esc(current.nonFunctionalRequirements) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-stories">User Stories (one per line)</label>' +
                '<textarea id="prd-stories" class="textarea" rows="3">' + esc(current.userStories) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-ac">Acceptance Criteria (one per line)</label>' +
                '<textarea id="prd-ac" class="textarea" rows="3">' + esc(current.acceptanceCriteria) + '</textarea>' +
              '</div>' +
              '<div class="form-field full">' +
                '<label class="form-label" for="prd-metrics">Success Metrics (one per line)</label>' +
                '<textarea id="prd-metrics" class="textarea" rows="3">' + esc(current.successMetrics) + '</textarea>' +
              '</div>' +
            '</form>' +
          '</div>' +
          '<div class="card-footer flex justify-between items-center gap-2" style="flex-wrap:wrap;">' +
            '<span class="text-sm text-muted">AI fills empty technical sections on Generate</span>' +
            '<button type="button" class="btn btn-primary" id="btn-generate-prd">' + icon('sparkles') + ' Generate PRD</button>' +
          '</div>' +
        '</section>' +

        '<!-- Right Live Formatted Preview -->' +
        '<section class="prd-preview-paper" id="prd-preview-card">' +
          '<div class="prd-doc-toolbar">' +
            '<div class="flex items-center gap-2" style="flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-ghost btn-sm" id="btn-prd-edit">' + icon('edit') + ' Edit PRD</button>' +
              '<button type="button" class="btn btn-sage btn-sm" id="btn-prd-save">' + icon('save') + ' Save PRD</button>' +
            '</div>' +
            '<div class="flex items-center gap-2" style="flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-prd-download">' + icon('download') + ' Download</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-prd-pdf">' + icon('printer') + ' Export PDF</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="btn-prd-docx">' + icon('file') + ' Export DOCX</button>' +
            '</div>' +
          '</div>' +
          '<div id="prd-preview-content">' + ui.renderPrdDocumentHtml(current) + '</div>' +
        '</section>' +
      '</div>';

    function readFormValues() {
      return {
        id: (current.id && current.id !== 'prd-new') ? current.id : 'prd-' + Date.now(),
        productName: document.getElementById('prd-name').value.trim(),
        priority: document.getElementById('prd-priority').value,
        version: document.getElementById('prd-version').value.trim() || 'v1.0',
        status: current.status || 'Draft',
        updated: new Date().toISOString().slice(0, 10),
        overview: document.getElementById('prd-overview').value.trim(),
        problemStatement: document.getElementById('prd-problem').value.trim(),
        targetUsers: document.getElementById('prd-users').value.trim(),
        businessObjectives: document.getElementById('prd-objectives').value.trim(),
        functionalRequirements: document.getElementById('prd-fr').value.trim(),
        nonFunctionalRequirements: document.getElementById('prd-nfr').value.trim(),
        userStories: document.getElementById('prd-stories').value.trim(),
        acceptanceCriteria: document.getElementById('prd-ac').value.trim(),
        successMetrics: document.getElementById('prd-metrics').value.trim()
      };
    }

    function updatePreviewOnly() {
      const data = readFormValues();
      document.getElementById('prd-preview-content').innerHTML = ui.renderPrdDocumentHtml(data);
    }

    document.getElementById('prd-form').addEventListener('input', updatePreviewOnly);
    document.getElementById('prd-form').addEventListener('change', updatePreviewOnly);

    document.getElementById('prd-load-select').addEventListener('change', function (e) {
      const val = e.target.value;
      if (!val) {
        store.ui.activePrdId = null;
        store.ui.prdDraft = {
          id: 'prd-new', productName: '', version: 'v1.0', status: 'Draft', priority: 'High',
          updated: new Date().toISOString().slice(0, 10),
          overview: '', problemStatement: '', targetUsers: '', businessObjectives: '',
          functionalRequirements: '', nonFunctionalRequirements: '', userStories: '',
          acceptanceCriteria: '', successMetrics: ''
        };
      } else {
        store.ui.prdDraft = null;
        store.ui.activePrdId = val;
      }
      window.PMCopilot.views.prd(container);
    });

    document.getElementById('btn-generate-prd').addEventListener('click', function () {
      const data = readFormValues();
      const okName = !!data.productName;
      const okOv = !!data.overview;
      const okProb = !!data.problemStatement;
      document.getElementById('prd-name-err').textContent = okName ? '' : 'Product name is required.';
      document.getElementById('prd-overview-err').textContent = okOv ? '' : 'Product overview is required.';
      document.getElementById('prd-problem-err').textContent = okProb ? '' : 'Problem statement is required.';
      if (!okName || !okOv || !okProb) {
        ui.toast('Missing required fields', 'Please fill Product Name, Overview, and Problem Statement.', 'error');
        return;
      }

      const btn = document.getElementById('btn-generate-prd');
      btn.disabled = true;
      btn.innerHTML = icon('refresh') + ' Generating...';

      setTimeout(function () {
        if (!data.targetUsers) {
          data.targetUsers = 'Active mobile and web customers encountering friction described in customer feedback reports.';
          document.getElementById('prd-users').value = data.targetUsers;
        }
        if (!data.businessObjectives) {
          data.businessObjectives = '- Resolve recurring customer pain points linked to ' + data.productName + '.\n- Improve task completion rate and post-interaction CSAT.';
          document.getElementById('prd-objectives').value = data.businessObjectives;
        }
        if (!data.functionalRequirements) {
          data.functionalRequirements = '- Core user workflow addressing: ' + data.problemStatement.slice(0, 90) + '.\n- Clear inline status and error guidance states.\n- Analytics event instrumentation for funnel monitoring.';
          document.getElementById('prd-fr').value = data.functionalRequirements;
        }
        if (!data.nonFunctionalRequirements) {
          data.nonFunctionalRequirements = '- Sub-second response time at p95 under peak load.\n- WCAG AA accessibility compliance.\n- Resilient fallback handling on degraded networks.';
          document.getElementById('prd-nfr').value = data.nonFunctionalRequirements;
        }
        if (!data.userStories) {
          data.userStories = 'As a customer, I want a reliable ' + data.productName + ' experience so that I can complete my task without friction.\nAs a product manager, I want usage telemetry so that I can measure adoption and impact.';
          document.getElementById('prd-stories').value = data.userStories;
        }
        if (!data.acceptanceCriteria) {
          data.acceptanceCriteria = '- Feature handles happy path and transient error cases gracefully.\n- UI verified on desktop, tablet, and mobile viewports.\n- Key analytics events fire accurately.';
          document.getElementById('prd-ac').value = data.acceptanceCriteria;
        }
        if (!data.successMetrics) {
          data.successMetrics = '- Reduction in related negative customer reviews by >= 30%.\n- Feature adoption rate >= 40% within 30 days of launch.\n- Task completion CSAT >= 4.5 / 5.0.';
          document.getElementById('prd-metrics').value = data.successMetrics;
        }

        store.ui.prdDraft = data;
        document.getElementById('prd-preview-content').innerHTML = ui.renderPrdDocumentHtml(data);
        btn.disabled = false;
        btn.innerHTML = icon('sparkles') + ' Generate PRD';
        ui.toast('PRD generated', 'Formatted preview for "' + data.productName + '" is ready to save or export.');
      }, 550);
    });

    document.getElementById('btn-prd-edit').addEventListener('click', function () {
      const nameInput = document.getElementById('prd-name');
      nameInput.focus();
      nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    document.getElementById('btn-prd-save').addEventListener('click', function () {
      const data = readFormValues();
      if (!data.productName) {
        ui.toast('Cannot save PRD', 'Please enter a Product Name first.', 'error');
        document.getElementById('prd-name').focus();
        return;
      }
      const existingIdx = s.prds.findIndex(function (p) { return p.id === data.id; });
      if (existingIdx !== -1) {
        s.prds[existingIdx] = data;
      } else {
        s.prds.unshift(data);
      }
      const docIdx = s.documents.findIndex(function (d) { return d.sourceId === data.id && d.category === 'PRD'; });
      const docEntry = {
        id: docIdx !== -1 ? s.documents[docIdx].id : 'doc-prd-' + Date.now(),
        name: data.productName + ' PRD',
        type: 'PRD',
        category: 'PRD',
        date: data.updated,
        size: Math.max(24, Math.round(store.formatPrdAsMarkdown(data).length / 40)) + ' KB',
        status: data.status || 'Draft',
        sourceId: data.id,
        content: store.formatPrdAsMarkdown(data)
      };
      if (docIdx !== -1) s.documents[docIdx] = docEntry;
      else s.documents.unshift(docEntry);

      store.ui.activePrdId = data.id;
      store.ui.prdDraft = null;
      store.addActivity('Saved PRD "' + data.productName + '" to Documents', 'forest', 'documents');
      store.save();
      ui.toast('PRD saved', '"' + data.productName + '" is saved in Documents.');
      window.PMCopilot.views.prd(container);
    });

    document.getElementById('btn-prd-download').addEventListener('click', function () {
      const data = readFormValues();
      ui.downloadFile(ui.slugify(data.productName || 'prd') + '-prd.md', store.formatPrdAsMarkdown(data), 'text/markdown;charset=utf-8');
      ui.toast('PRD downloaded', 'Saved as Markdown (.md) document.');
    });

    document.getElementById('btn-prd-pdf').addEventListener('click', function () {
      ui.exportPrdAsPdf(readFormValues());
    });

    document.getElementById('btn-prd-docx').addEventListener('click', function () {
      ui.exportPrdAsWord(readFormValues());
    });
  };

  /* --------------------------------------------------------------------------
     9. DOCUMENTS
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.documents = function (container) {
    const s = store.state;
    const filtered = s.documents.filter(function (d) {
      const q = local.docSearch.trim().toLowerCase();
      const mQ = !q || d.name.toLowerCase().indexOf(q) !== -1 || d.type.toLowerCase().indexOf(q) !== -1;
      const mC = local.docCategory === 'All' || d.category === local.docCategory;
      const mS = local.docStatus === 'All' || d.status === local.docStatus;
      return mQ && mC && mS;
    });

    const dsCount = s.documents.filter(function (d) { return d.category === 'Dataset'; }).length;
    const prdCount = s.documents.filter(function (d) { return d.category === 'PRD'; }).length;
    const repCount = s.documents.filter(function (d) { return d.category === 'Report'; }).length;

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('documents') + ' Library & Exports</span>' +
          '<h1 class="page-title">Documents</h1>' +
          '<p class="page-subtitle">Manage all uploaded feedback datasets, reports, and generated PRDs from one place.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" data-nav="upload">' + icon('upload') + ' Upload Dataset</button>' +
          '<button type="button" class="btn btn-primary" data-nav="prd">' + icon('plus') + ' New PRD</button>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid kpi-grid-3">' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Feedback Datasets</span><span class="kpi-icon">' + icon('fileSpreadsheet') + '</span></div><div class="kpi-value">' + dsCount + '</div><div class="kpi-meta">CSV and Excel uploads</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Generated PRDs</span><span class="kpi-icon pos">' + icon('prd') + '</span></div><div class="kpi-value">' + prdCount + '</div><div class="kpi-meta">Drafts and approved specs</div></div>' +
        '<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Reports & Files</span><span class="kpi-icon">' + icon('file') + '</span></div><div class="kpi-value">' + repCount + '</div><div class="kpi-meta">PDF, DOCX, and text reports</div></div>' +
      '</div>' +

      '<section class="card">' +
        '<div class="card-header">' +
          '<div class="toolbar-group">' +
            '<div class="input-wrap">' + icon('search') + '<input type="text" class="input input-with-icon" id="docs-search" placeholder="Search documents..." value="' + esc(local.docSearch) + '" /></div>' +
            '<select class="select" id="docs-category">' +
              ['All', 'Dataset', 'PRD', 'Report'].map(function (c) { return '<option value="' + c + '"' + (local.docCategory === c ? ' selected' : '') + '>' + (c === 'All' ? 'All Types' : c) + '</option>'; }).join('') +
            '</select>' +
            '<select class="select" id="docs-status">' +
              ['All', 'Approved', 'Processed', 'Ready', 'Draft'].map(function (st) { return '<option value="' + st + '"' + (local.docStatus === st ? ' selected' : '') + '>' + (st === 'All' ? 'All Statuses' : st) + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
          '<span class="text-sm text-muted">' + filtered.length + ' document(s)</span>' +
        '</div>' +

        (filtered.length
          ? '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Document Name</th><th>Type</th><th>Date</th><th>Size</th><th>Status</th><th style="text-align:right;">Actions</th></tr></thead>' +
              '<tbody>' + filtered.map(function (d) {
                return '<tr>' +
                  '<td><div class="flex items-center gap-3">' +
                    '<span class="item-icon-box">' + icon(d.category === 'Dataset' ? 'fileSpreadsheet' : d.category === 'PRD' ? 'prd' : 'file') + '</span>' +
                    '<span class="cell-primary">' + esc(d.name) + '</span>' +
                  '</div></td>' +
                  '<td><span class="badge badge-neutral">' + esc(d.type) + '</span></td>' +
                  '<td style="white-space:nowrap;" class="text-secondary">' + esc(ui.formatDate(d.date)) + '</td>' +
                  '<td class="text-secondary">' + esc(d.size || '—') + '</td>' +
                  '<td>' + ui.statusBadge(d.status) + '</td>' +
                  '<td style="text-align:right;"><div class="table-actions">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-doc-preview="' + esc(d.id) + '">' + icon('eye') + ' Preview</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-doc-download="' + esc(d.id) + '" aria-label="Download">' + icon('download') + '</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--neg-text);" data-doc-delete="' + esc(d.id) + '" aria-label="Delete">' + icon('trash') + '</button>' +
                  '</div></td>' +
                '</tr>';
              }).join('') + '</tbody></table></div>'
          : ui.emptyState('documents', 'No documents found', 'Upload a feedback dataset or save a generated PRD to populate your library.')
        ) +
      '</section>';

    const ds = document.getElementById('docs-search');
    ds.addEventListener('input', function () {
      local.docSearch = ds.value;
      const pos = ds.selectionStart;
      window.PMCopilot.views.documents(container);
      const next = document.getElementById('docs-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    document.getElementById('docs-category').addEventListener('change', function (e) {
      local.docCategory = e.target.value;
      window.PMCopilot.views.documents(container);
    });
    document.getElementById('docs-status').addEventListener('change', function (e) {
      local.docStatus = e.target.value;
      window.PMCopilot.views.documents(container);
    });

    function getPrdForDoc(doc) {
      return doc.category === 'PRD' ? s.prds.find(function (p) { return p.id === doc.sourceId; }) : null;
    }

    container.querySelectorAll('[data-doc-preview]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const doc = s.documents.find(function (x) { return x.id === btn.getAttribute('data-doc-preview'); });
        if (!doc) return;
        const linkedPrd = getPrdForDoc(doc);
        ui.openModal({
          title: doc.name,
          subtitle: doc.type + ' · ' + ui.formatDate(doc.date) + ' · ' + doc.status,
          size: 'lg',
          bodyHtml: linkedPrd
            ? '<div style="border:1px solid var(--border);border-radius:10px;overflow:hidden;">' + ui.renderPrdDocumentHtml(linkedPrd) + '</div>'
            : '<pre class="preview-pre">' + esc(doc.content || 'Document preview is available for uploaded text/CSV files and saved PRDs.') + '</pre>',
          footerHtml:
            (linkedPrd ? '<button type="button" class="btn btn-sage" id="doc-open-editor">' + icon('edit') + ' Edit in PRD Generator</button>' : '') +
            '<button type="button" class="btn btn-primary" id="doc-modal-dl">' + icon('download') + ' Download</button>' +
            '<button type="button" class="btn btn-secondary" id="doc-modal-close">Close</button>',
          onMount: function () {
            document.getElementById('doc-modal-close').addEventListener('click', ui.closeModal);
            const editBtn = document.getElementById('doc-open-editor');
            if (editBtn && linkedPrd) {
              editBtn.addEventListener('click', function () {
                store.ui.activePrdId = linkedPrd.id;
                store.ui.prdDraft = null;
                ui.closeModal();
                window.PMCopilot.navigate('prd');
              });
            }
            document.getElementById('doc-modal-dl').addEventListener('click', function () {
              if (linkedPrd) {
                ui.downloadFile(ui.slugify(linkedPrd.productName) + '-prd.md', store.formatPrdAsMarkdown(linkedPrd), 'text/markdown;charset=utf-8');
              } else {
                ui.downloadFile(doc.name, doc.content || doc.name, 'text/plain;charset=utf-8');
              }
              ui.toast('Downloaded', doc.name + ' saved to your device.');
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-doc-download]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const doc = s.documents.find(function (x) { return x.id === btn.getAttribute('data-doc-download'); });
        if (!doc) return;
        const linkedPrd = getPrdForDoc(doc);
        if (linkedPrd) {
          ui.downloadFile(ui.slugify(linkedPrd.productName) + '-prd.md', store.formatPrdAsMarkdown(linkedPrd), 'text/markdown;charset=utf-8');
        } else {
          ui.downloadFile(doc.name, doc.content || doc.name, 'text/plain;charset=utf-8');
        }
        ui.toast('Downloaded', doc.name + ' downloaded.');
      });
    });

    container.querySelectorAll('[data-doc-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-doc-delete');
        const doc = s.documents.find(function (x) { return x.id === id; });
        if (!doc) return;
        ui.confirmAction({
          title: 'Delete document?',
          message: 'Delete "' + doc.name + '" from your document library?',
          confirmLabel: 'Delete Document',
          danger: true,
          onConfirm: function () {
            s.documents = s.documents.filter(function (x) { return x.id !== id; });
            store.save();
            ui.toast('Document deleted', doc.name + ' removed.');
            window.PMCopilot.views.documents(container);
          }
        });
      });
    });
  };

  /* --------------------------------------------------------------------------
     10. SETTINGS
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.settings = function (container) {
    const s = store.state;
    const tab = store.ui.settingsTab || 'profile';

    const themes = [
      { id: 'forest-sage', name: 'Forest & Sage (Default)', desc: 'Signature AI Product Copilot palette', swatches: ['#183D32', '#244C3B', '#A8B9A0', '#E5EDE5'] },
      { id: 'deep-pine', name: 'Deep Pine', desc: 'Cooler evergreen with misty slate accents', swatches: ['#122C2A', '#1D4440', '#94B2AB', '#E1ECEA'] },
      { id: 'warm-botanical', name: 'Warm Botanical', desc: 'Softer olive-sage and natural paper canvas', swatches: ['#243B2F', '#335241', '#B5BFA6', '#EBEEDE'] }
    ];

    let panelHtml = '';
    if (tab === 'profile') {
      panelHtml =
        '<section class="card">' +
          '<div class="card-header"><div><h2 class="card-title">Profile Information</h2><p class="card-subtitle">Update how your name and role appear across the workspace</p></div></div>' +
          '<div class="card-body">' +
            '<div class="flex items-center gap-3 mb-4">' +
              '<span class="avatar" style="width:52px;height:52px;font-size:18px;">' + esc(s.user.initials) + '</span>' +
              '<div><div class="font-semibold" style="font-size:15px;">' + esc(s.user.name) + '</div><div class="text-sm text-muted">' + esc(s.user.role) + ' · ' + esc(s.user.company) + '</div></div>' +
            '</div>' +
            '<form id="settings-profile-form" class="form-grid">' +
              '<div class="form-field"><label class="form-label" for="sp-name">Full Name</label><input id="sp-name" class="input" value="' + esc(s.user.name) + '" /></div>' +
              '<div class="form-field"><label class="form-label" for="sp-email">Email Address</label><input id="sp-email" type="email" class="input" value="' + esc(s.user.email) + '" /></div>' +
              '<div class="form-field"><label class="form-label" for="sp-role">Role / Title</label><input id="sp-role" class="input" value="' + esc(s.user.role) + '" /></div>' +
              '<div class="form-field"><label class="form-label" for="sp-company">Team / Company</label><input id="sp-company" class="input" value="' + esc(s.user.company) + '" /></div>' +
            '</form>' +
          '</div>' +
          '<div class="card-footer flex justify-between items-center">' +
            '<span class="text-sm text-muted">Saved locally in your browser</span>' +
            '<button type="button" class="btn btn-primary" id="btn-save-profile">' + icon('save') + ' Save Profile</button>' +
          '</div>' +
        '</section>';
    } else if (tab === 'preferences') {
      panelHtml =
        '<section class="card">' +
          '<div class="card-header"><div><h2 class="card-title">Application Preferences</h2><p class="card-subtitle">Customize default workspace behavior and demo data</p></div></div>' +
          '<div class="card-body">' +
            '<div class="form-grid">' +
              '<div class="form-field">' +
                '<label class="form-label" for="pref-project">Default Active Project</label>' +
                '<select id="pref-project" class="select">' + s.projects.map(function (p) { return '<option value="' + esc(p.id) + '"' + (s.activeProjectId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
              '</div>' +
              '<div class="form-field">' +
                '<label class="form-label" for="pref-confidence">AI Confidence Threshold: <strong id="pref-conf-val">' + s.settings.confidenceThreshold + '%</strong></label>' +
                '<input id="pref-confidence" type="range" min="50" max="95" step="5" value="' + s.settings.confidenceThreshold + '" style="margin-top:8px;" />' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:18px;border-top:1px solid var(--border-subtle);padding-top:16px;">' +
              '<div class="toggle-row">' +
                '<div><div class="toggle-title">Auto-save PRD drafts</div><div class="toggle-desc">Automatically retain active draft changes in local browser storage</div></div>' +
                '<label class="switch"><input type="checkbox" id="pref-autosave"' + (s.settings.autoSavePrd ? ' checked' : '') + '><span class="switch-slider"></span></label>' +
              '</div>' +
              '<div class="toggle-row">' +
                '<div><div class="toggle-title">Reset demo workspace data</div><div class="toggle-desc">Restore original sample reviews, themes, features, PRDs, and settings</div></div>' +
                '<button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">' + icon('reset') + ' Reset Data</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="card-footer flex justify-between items-center">' +
            '<span class="text-sm text-muted">No backend files are affected</span>' +
            '<button type="button" class="btn btn-primary" id="btn-save-prefs">' + icon('save') + ' Save Preferences</button>' +
          '</div>' +
        '</section>';
    } else if (tab === 'theme') {
      panelHtml =
        '<section class="card">' +
          '<div class="card-header"><div><h2 class="card-title">Theme Selection</h2><p class="card-subtitle">Forest Green + Sage Green is the default signature palette</p></div></div>' +
          '<div class="card-body">' +
            '<div class="theme-cards-grid">' +
              themes.map(function (t) {
                const active = (s.settings.theme || 'forest-sage') === t.id;
                return '<button type="button" class="theme-option-card' + (active ? ' active' : '') + '" data-select-theme="' + t.id + '">' +
                  '<div class="theme-swatches">' + t.swatches.map(function (hex) { return '<span class="theme-swatch" style="background:' + hex + ';"></span>'; }).join('') + '</div>' +
                  '<div class="font-semibold" style="font-size:13.5px;">' + esc(t.name) + '</div>' +
                  '<div class="text-sm text-muted" style="margin-top:3px;">' + esc(t.desc) + '</div>' +
                '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>';
    } else {
      panelHtml =
        '<section class="card">' +
          '<div class="card-header"><div><h2 class="card-title">Notification Preferences</h2><p class="card-subtitle">Control which workspace alerts appear in your notification center</p></div></div>' +
          '<div class="card-body">' +
            '<div class="toggle-row"><div><div class="toggle-title">High-priority findings</div><div class="toggle-desc">Notify when AI flags a requirement with priority score ≥ 7.6</div></div><label class="switch"><input type="checkbox" id="nt-high"' + (s.settings.notifyHighPriority ? ' checked' : '') + '><span class="switch-slider"></span></label></div>' +
            '<div class="toggle-row"><div><div class="toggle-title">Upload processing complete</div><div class="toggle-desc">Alert when CSV/Excel datasets finish parsing</div></div><label class="switch"><input type="checkbox" id="nt-upload"' + (s.settings.notifyUploads ? ' checked' : '') + '><span class="switch-slider"></span></label></div>' +
            '<div class="toggle-row"><div><div class="toggle-title">Human review reminders</div><div class="toggle-desc">Remind me when AI findings remain pending approval</div></div><label class="switch"><input type="checkbox" id="nt-review"' + (s.settings.notifyReviews ? ' checked' : '') + '><span class="switch-slider"></span></label></div>' +
            '<div class="toggle-row"><div><div class="toggle-title">Weekly insights digest</div><div class="toggle-desc">Summary of feedback trends and theme spikes every Monday</div></div><label class="switch"><input type="checkbox" id="nt-digest"' + (s.settings.notifyWeeklyDigest ? ' checked' : '') + '><span class="switch-slider"></span></label></div>' +
          '</div>' +
          '<div class="card-footer flex justify-between items-center">' +
            '<span class="text-sm text-muted">Preferences update instantly</span>' +
            '<button type="button" class="btn btn-primary" id="btn-save-notifs">' + icon('save') + ' Save Notifications</button>' +
          '</div>' +
        '</section>';
    }

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('settings') + ' Workspace Configuration</span>' +
          '<h1 class="page-title">Settings</h1>' +
          '<p class="page-subtitle">Manage your profile, application preferences, visual theme, and notifications.</p>' +
        '</div>' +
      '</div>' +
      '<div class="settings-layout">' +
        '<nav class="settings-nav" aria-label="Settings sections">' +
          [
            ['profile', 'user', 'Profile Information'],
            ['preferences', 'sliders', 'Preferences'],
            ['theme', 'palette', 'Theme Selection'],
            ['notifications', 'bell', 'Notifications']
          ].map(function (item) {
            return '<button type="button" class="settings-nav-btn' + (tab === item[0] ? ' active' : '') + '" data-settings-tab="' + item[0] + '">' + icon(item[1]) + ' ' + item[2] + '</button>';
          }).join('') +
        '</nav>' +
        '<div>' + panelHtml + '</div>' +
      '</div>';

    container.querySelectorAll('[data-settings-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.ui.settingsTab = btn.getAttribute('data-settings-tab');
        window.PMCopilot.views.settings(container);
      });
    });

    const saveProf = document.getElementById('btn-save-profile');
    if (saveProf) {
      saveProf.addEventListener('click', function () {
        const name = document.getElementById('sp-name').value.trim();
        const email = document.getElementById('sp-email').value.trim();
        if (!name || !email) {
          ui.toast('Missing details', 'Name and email address are required.', 'error');
          return;
        }
        s.user.name = name;
        s.user.email = email;
        s.user.role = document.getElementById('sp-role').value.trim() || s.user.role;
        s.user.company = document.getElementById('sp-company').value.trim() || s.user.company;
        const parts = name.split(/\s+/);
        s.user.initials = ((parts[0] ? parts[0][0] : 'U') + (parts[1] ? parts[1][0] : '')).toUpperCase();
        store.save();
        window.PMCopilot.updateUserHeader();
        ui.toast('Profile saved', 'Your profile details have been updated.');
        window.PMCopilot.views.settings(container);
      });
    }

    const confRange = document.getElementById('pref-confidence');
    if (confRange) {
      confRange.addEventListener('input', function () {
        document.getElementById('pref-conf-val').textContent = confRange.value + '%';
      });
    }

    const savePrefs = document.getElementById('btn-save-prefs');
    if (savePrefs) {
      savePrefs.addEventListener('click', function () {
        s.activeProjectId = document.getElementById('pref-project').value;
        s.settings.confidenceThreshold = Number(document.getElementById('pref-confidence').value);
        s.settings.autoSavePrd = document.getElementById('pref-autosave').checked;
        store.save();
        window.PMCopilot.updateProjectHeader();
        ui.toast('Preferences saved', 'Default project and AI settings updated.');
      });
    }

    const resetBtn = document.getElementById('btn-reset-demo');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        ui.confirmAction({
          title: 'Reset demo data?',
          message: 'This restores the initial sample reviews, themes, features, PRDs, and settings.',
          confirmLabel: 'Reset Workspace',
          danger: true,
          onConfirm: function () {
            store.resetAll();
            store.applyTheme(store.state.settings.theme);
            window.PMCopilot.updateAllChrome();
            ui.toast('Workspace reset', 'Original demo data has been restored.');
            window.PMCopilot.views.settings(container);
          }
        });
      });
    }

    container.querySelectorAll('[data-select-theme]').forEach(function (card) {
      card.addEventListener('click', function () {
        const themeId = card.getAttribute('data-select-theme');
        s.settings.theme = themeId;
        store.applyTheme(themeId);
        store.save();
        ui.toast('Theme updated', 'Switched workspace palette successfully.');
        window.PMCopilot.views.settings(container);
      });
    });

    const saveNotifs = document.getElementById('btn-save-notifs');
    if (saveNotifs) {
      saveNotifs.addEventListener('click', function () {
        s.settings.notifyHighPriority = document.getElementById('nt-high').checked;
        s.settings.notifyUploads = document.getElementById('nt-upload').checked;
        s.settings.notifyReviews = document.getElementById('nt-review').checked;
        s.settings.notifyWeeklyDigest = document.getElementById('nt-digest').checked;
        store.save();
        ui.toast('Notifications saved', 'Your alert preferences have been updated.');
      });
    }
  };
})();
