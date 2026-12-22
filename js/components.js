/* ============================================================================
   Reusable UI Primitives & File Helpers
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};

(function () {
  const icon = function (n, c) { return window.PMCopilot.icon(n, c); };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function badge(label, variant, withDot) {
    const cls = 'badge badge-' + (variant || String(label || 'neutral').toLowerCase().replace(/\s+/g, '-'));
    return '<span class="' + cls + '">' + (withDot ? '<span class="badge-dot"></span>' : '') + escapeHtml(label) + '</span>';
  }

  function sentimentBadge(sentiment) {
    const map = { Positive: 'positive', Negative: 'negative', Neutral: 'neutral' };
    return badge(sentiment || 'Neutral', map[sentiment] || 'neutral', true);
  }

  function priorityBadge(priority) {
    const map = { High: 'high', Medium: 'medium', Low: 'low', Critical: 'high' };
    return badge(priority || 'Medium', map[priority] || 'neutral', false);
  }

  function statusBadge(status) {
    const map = {
      Pending: 'pending',
      Approved: 'approved',
      Rejected: 'rejected',
      Modified: 'modified',
      Processed: 'processed',
      Ready: 'ready',
      Draft: 'draft',
      Uploading: 'pending'
    };
    return badge(status || 'Ready', map[status] || 'neutral', true);
  }

  function renderStars(rating) {
    const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    let out = '<span class="stars" aria-label="' + r + ' out of 5 stars">';
    for (let i = 1; i <= 5; i++) {
      out += i <= r ? icon('starFilled') : icon('starEmpty', 'star-empty');
    }
    return out + '</span>';
  }

  function toast(title, desc, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    const ic = type === 'error' ? 'alertCircle' : type === 'info' ? 'info' : 'checkCircle';
    el.className = 'toast' + (type ? ' toast-' + type : '');
    el.innerHTML = icon(ic) +
      '<div class="toast-text">' +
        '<div class="toast-title">' + escapeHtml(title) + '</div>' +
        (desc ? '<div class="toast-desc">' + escapeHtml(desc) + '</div>' : '') +
      '</div>';
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 180ms ease';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
    }, 3400);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const sizeCls = opts.size === 'lg' ? ' modal-lg' : opts.size === 'sm' ? ' modal-sm' : '';
    root.innerHTML =
      '<div class="modal-backdrop" id="modal-backdrop"></div>' +
      '<div class="modal-dialog' + sizeCls + '" role="dialog" aria-modal="true" aria-label="' + escapeHtml(opts.title || 'Dialog') + '">' +
        '<div class="modal-header">' +
          '<div>' +
            '<h3>' + escapeHtml(opts.title || '') + '</h3>' +
            (opts.subtitle ? '<p class="modal-subtitle">' + escapeHtml(opts.subtitle) + '</p>' : '') +
          '</div>' +
          '<button type="button" class="icon-btn" id="modal-close-btn" aria-label="Close modal">' + icon('x') + '</button>' +
        '</div>' +
        '<div class="modal-body" id="modal-body">' + (opts.bodyHtml || '') + '</div>' +
        (opts.footerHtml !== undefined ? '<div class="modal-footer" id="modal-footer">' + opts.footerHtml + '</div>' : '') +
      '</div>';

    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    document.getElementById('modal-backdrop').addEventListener('click', closeModal);
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    if (typeof opts.onMount === 'function') {
      opts.onMount(root);
    }
  }

  function confirmAction(opts) {
    openModal({
      title: opts.title || 'Confirm action',
      size: 'sm',
      bodyHtml: '<p class="text-secondary" style="line-height:1.6;">' + escapeHtml(opts.message || 'Are you sure you want to continue?') + '</p>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="confirm-cancel">Cancel</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="confirm-ok">' + escapeHtml(opts.confirmLabel || 'Confirm') + '</button>',
      onMount: function () {
        document.getElementById('confirm-cancel').addEventListener('click', closeModal);
        document.getElementById('confirm-ok').addEventListener('click', function () {
          closeModal();
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
        });
      }
    });
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function downloadSampleCsv() {
    downloadFile('sample_customer_feedback.csv', window.PMCopilot.SAMPLE_CSV, 'text/csv;charset=utf-8');
    toast('Sample CSV downloaded', 'sample_customer_feedback.csv is ready to inspect or upload.');
  }

  function parseCsvLine(line) {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    result.push(cur.trim());
    return result;
  }

  function parseCsv(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(function (l) { return l.trim().length > 0; });
    if (!lines.length) return { headers: [], rows: [] };
    const headers = parseCsvLine(lines[0]);
    const rows = lines.slice(1).map(function (line) {
      const cols = parseCsvLine(line);
      const obj = {};
      headers.forEach(function (h, idx) { obj[h] = cols[idx] || ''; });
      return obj;
    });
    return { headers: headers, rows: rows };
  }

  function slugify(str) {
    return String(str || 'document').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'document';
  }

  function renderPrdDocumentHtml(prd) {
    const listHtml = function (text) {
      const lines = String(text || '').split('\n').map(function (l) { return l.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean);
      if (!lines.length) return '<p class="text-muted">Not specified yet.</p>';
      return '<ul>' + lines.map(function (l) { return '<li>' + escapeHtml(l) + '</li>'; }).join('') + '</ul>';
    };
    const storiesHtml = function (text) {
      const lines = String(text || '').split('\n').map(function (l) { return l.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean);
      if (!lines.length) return '<p class="text-muted">Not specified yet.</p>';
      return lines.map(function (l) { return '<div class="prd-story-card">' + escapeHtml(l) + '</div>'; }).join('');
    };

    return (
      '<div class="prd-doc-body">' +
        '<div class="prd-doc-header">' +
          '<div class="prd-doc-eyebrow">Product Requirements Document</div>' +
          '<div class="prd-doc-title">' + escapeHtml(prd.productName || 'Untitled Product Requirement') + '</div>' +
          '<div class="prd-meta-grid">' +
            '<div class="prd-meta-item"><label>Version</label><span>' + escapeHtml(prd.version || 'v1.0') + '</span></div>' +
            '<div class="prd-meta-item"><label>Priority</label><span>' + priorityBadge(prd.priority || 'High') + '</span></div>' +
            '<div class="prd-meta-item"><label>Status</label><span>' + statusBadge(prd.status || 'Draft') + '</span></div>' +
            '<div class="prd-meta-item"><label>Updated</label><span>' + escapeHtml(formatDate(prd.updated || new Date().toISOString().slice(0, 10))) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="prd-section"><h4>1. Product Overview</h4><p>' + escapeHtml(prd.overview || 'Provide an overview to populate this section.') + '</p></div>' +
        '<div class="prd-section"><h4>2. Problem Statement</h4><p>' + escapeHtml(prd.problemStatement || 'Describe the core customer problem.') + '</p></div>' +
        '<div class="prd-section"><h4>3. Target Users</h4><p>' + escapeHtml(prd.targetUsers || 'Specify the primary user segment.') + '</p></div>' +
        '<div class="prd-section"><h4>4. Business Objectives</h4>' + listHtml(prd.businessObjectives) + '</div>' +
        '<div class="prd-section"><h4>5. Functional Requirements</h4>' + listHtml(prd.functionalRequirements) + '</div>' +
        '<div class="prd-section"><h4>6. Non-Functional Requirements</h4>' + listHtml(prd.nonFunctionalRequirements) + '</div>' +
        '<div class="prd-section"><h4>7. User Stories</h4>' + storiesHtml(prd.userStories) + '</div>' +
        '<div class="prd-section"><h4>8. Acceptance Criteria</h4>' + listHtml(prd.acceptanceCriteria) + '</div>' +
        '<div class="prd-section" style="margin-bottom:0;"><h4>9. Success Metrics</h4>' + listHtml(prd.successMetrics) + '</div>' +
      '</div>'
    );
  }

  function exportPrdAsWord(prd) {
    const html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>' + escapeHtml(prd.productName) + '</title>' +
      '<style>body{font-family:Calibri,Arial,sans-serif;color:#14241e;line-height:1.5;}h1{color:#183D32;border-bottom:2px solid #183D32;padding-bottom:6px;}h2{color:#183D32;margin-top:18px;}li{margin-bottom:4px;}</style></head>' +
      '<body>' + renderPrdDocumentHtml(prd).replace(/class="prd-doc-title"/g, 'style="font-size:22pt;font-weight:bold;color:#183D32;"').replace(/<h4>/g, '<h2 style="font-size:13pt;color:#183D32;">').replace(/<\/h4>/g, '</h2>') + '</body></html>';
    downloadFile(slugify(prd.productName) + '-prd.doc', html, 'application/msword');
    toast('DOCX-compatible file exported', 'Saved as ' + slugify(prd.productName) + '-prd.doc (opens in Microsoft Word & Google Docs).');
  }

  function exportPrdAsPdf(prd) {
    const printRoot = document.getElementById('print-root');
    if (!printRoot) return;
    printRoot.innerHTML = renderPrdDocumentHtml(prd);
    toast('Preparing PDF export', 'Choose "Save as PDF" in the print dialog.', 'info');
    setTimeout(function () { window.print(); }, 180);
  }

  function emptyState(iconName, title, desc, actionHtml) {
    return '<div class="empty-state">' +
      '<div class="empty-state-icon">' + icon(iconName) + '</div>' +
      '<h4>' + escapeHtml(title) + '</h4>' +
      '<p>' + escapeHtml(desc) + '</p>' +
      (actionHtml ? '<div class="mt-2">' + actionHtml + '</div>' : '') +
    '</div>';
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  window.PMCopilot.ui = {
    escapeHtml: escapeHtml,
    formatDate: formatDate,
    formatBytes: formatBytes,
    badge: badge,
    sentimentBadge: sentimentBadge,
    priorityBadge: priorityBadge,
    statusBadge: statusBadge,
    renderStars: renderStars,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmAction: confirmAction,
    downloadFile: downloadFile,
    downloadSampleCsv: downloadSampleCsv,
    parseCsv: parseCsv,
    slugify: slugify,
    renderPrdDocumentHtml: renderPrdDocumentHtml,
    exportPrdAsWord: exportPrdAsWord,
    exportPrdAsPdf: exportPrdAsPdf,
    emptyState: emptyState
  };
})();
