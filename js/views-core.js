/* ============================================================================
   Core Views (1–5): Dashboard, Upload Feedback, Customer Insights,
   Theme Analysis, Feature Discovery
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};
window.PMCopilot.views = window.PMCopilot.views || {};

(function () {
  const icon = function (n, c) { return window.PMCopilot.icon(n, c); };
  const store = window.PMCopilot.store;
  const ui = window.PMCopilot.ui;
  const esc = ui.escapeHtml;

  // Local filter state per page (kept smooth across re-renders)
  const local = {
    insightSearch: '',
    insightSentiment: 'All',
    insightRating: 'All',
    themeSearch: '',
    themeSentiment: 'All',
    themeSort: 'mentions',
    featureSearch: '',
    featureCategory: 'All'
  };

  function getProjectReviewsStats() {
    const counts = store.getSentimentCounts();
    const avgRating = store.state.reviews.length
      ? (store.state.reviews.reduce(function (s, r) { return s + Number(r.rating || 0); }, 0) / store.state.reviews.length).toFixed(1)
      : '0.0';
    return Object.assign({ avgRating: avgRating }, counts);
  }

  /* --------------------------------------------------------------------------
     1. DASHBOARD
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.dashboard = function (container) {
    const s = store.state;
    const project = store.getActiveProject();
    const stats = getProjectReviewsStats();
    const problemsCount = s.themes.filter(function (t) { return t.sentiment !== 'Positive'; }).length;
    const highPriorityFeatures = s.features.filter(function (f) {
      return store.getPriorityTier(store.computePriorityScore(f)) === 'High';
    });
    const medCount = s.features.filter(function (f) { return store.getPriorityTier(store.computePriorityScore(f)) === 'Medium'; }).length;
    const lowCount = s.features.filter(function (f) { return store.getPriorityTier(store.computePriorityScore(f)) === 'Low'; }).length;
    const totalFeatures = Math.max(s.features.length, 1);

    const firstName = (s.user.name || 'Vaishnavi').split(' ')[0];

    container.innerHTML =
      '<div class="dashboard-welcome">' +
        '<div>' +
          '<h1>Welcome back, ' + esc(firstName) + '</h1>' +
          '<p>Here is the latest customer intelligence summary for <strong>' + esc(project.name) + '</strong>. You have ' +
          store.getPendingReviewCount() + ' AI findings waiting for review and ' + highPriorityFeatures.length + ' high-priority opportunities ready for PRD drafting.</p>' +
        '</div>' +
        '<div class="welcome-actions">' +
          '<button type="button" class="btn btn-welcome-outline" data-nav="upload">' + icon('upload') + ' Upload Feedback</button>' +
          '<button type="button" class="btn btn-welcome-light" data-nav="prd">' + icon('prd') + ' Generate PRD</button>' +
        '</div>' +
      '</div>' +

      '<!-- Primary Sentiment KPIs -->' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card kpi-card-accent">' +
          '<div class="kpi-top"><span class="kpi-label">Total Customer Reviews</span><span class="kpi-icon">' + icon('insights') + '</span></div>' +
          '<div class="kpi-value">' + stats.total + '</div>' +
          '<div class="kpi-meta">Avg rating ' + stats.avgRating + ' / 5.0 · Active dataset</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Positive Feedback</span><span class="kpi-icon pos">' + icon('smile') + '</span></div>' +
          '<div class="kpi-value">' + stats.positive + '</div>' +
          '<div class="kpi-meta"><span class="kpi-trend-up">' + Math.round((stats.positive / Math.max(stats.total, 1)) * 100) + '%</span> of analysed reviews</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Negative Feedback</span><span class="kpi-icon neg">' + icon('frown') + '</span></div>' +
          '<div class="kpi-value">' + stats.negative + '</div>' +
          '<div class="kpi-meta"><span class="kpi-trend-down">' + Math.round((stats.negative / Math.max(stats.total, 1)) * 100) + '%</span> need attention</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Neutral Feedback</span><span class="kpi-icon neu">' + icon('meh') + '</span></div>' +
          '<div class="kpi-value">' + stats.neutral + '</div>' +
          '<div class="kpi-meta">' + Math.round((stats.neutral / Math.max(stats.total, 1)) * 100) + '% mixed or informational</div>' +
        '</div>' +
      '</div>' +

      '<!-- Secondary Product Discovery KPIs -->' +
      '<div class="kpi-grid kpi-grid-3">' +
        '<div class="kpi-card card-interactive" style="cursor:pointer;" data-nav="themes">' +
          '<div class="kpi-top"><span class="kpi-label">Identified Customer Problems</span><span class="kpi-icon warn">' + icon('themes') + '</span></div>' +
          '<div class="kpi-value">' + problemsCount + '</div>' +
          '<div class="kpi-meta">Recurring themes extracted · View analysis</div>' +
        '</div>' +
        '<div class="kpi-card card-interactive" style="cursor:pointer;" data-nav="features">' +
          '<div class="kpi-top"><span class="kpi-label">Discovered Feature Requests</span><span class="kpi-icon">' + icon('features') + '</span></div>' +
          '<div class="kpi-value">' + s.features.length + '</div>' +
          '<div class="kpi-meta">Aggregated from customer feedback evidence</div>' +
        '</div>' +
        '<div class="kpi-card card-interactive" style="cursor:pointer;" data-nav="prioritization">' +
          '<div class="kpi-top"><span class="kpi-label">High-Priority Requirements</span><span class="kpi-icon neg">' + icon('flame') + '</span></div>' +
          '<div class="kpi-value">' + highPriorityFeatures.length + '</div>' +
          '<div class="kpi-meta">Top-ranked impact & business value items</div>' +
        '</div>' +
      '</div>' +

      '<!-- Two Meaningful Visualizations -->' +
      '<div class="dashboard-charts-grid">' +
        '<section class="card">' +
          '<div class="card-header">' +
            '<div><h2 class="card-title">Feedback & Issue Trend</h2><p class="card-subtitle">Monthly review volume vs. flagged customer issues</p></div>' +
            '<div class="chart-legend">' +
              '<span class="legend-item"><span class="legend-swatch" style="background:#183D32;"></span>Reviews</span>' +
              '<span class="legend-item"><span class="legend-swatch" style="background:#6e8767;"></span>Issues</span>' +
            '</div>' +
          '</div>' +
          '<div class="card-body"><div id="dash-trend-chart"></div></div>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card-header">' +
            '<div><h2 class="card-title">Sentiment Distribution</h2><p class="card-subtitle">Snapshot across active feedback records</p></div>' +
          '</div>' +
          '<div class="card-body"><div id="dash-sentiment-donut"></div></div>' +
        '</section>' +
      '</div>' +

      '<!-- Priority Summary & Latest Insights -->' +
      '<div class="dashboard-lower-grid">' +
        '<section class="card">' +
          '<div class="card-header">' +
            '<div><h2 class="card-title">Latest Customer Insights</h2><p class="card-subtitle">Recent highlights analysed by AI</p></div>' +
            '<button type="button" class="btn-link" data-nav="insights">View all ' + icon('arrowRight') + '</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="clean-list">' +
              s.reviews.slice(0, 4).map(function (r) {
                return '<div class="clean-list-item">' +
                  '<div style="min-width:0;">' +
                    '<div class="flex items-center gap-2 mb-1">' +
                      '<span class="font-semibold text-sm">' + esc(r.product) + '</span>' +
                      ui.sentimentBadge(r.sentiment) +
                    '</div>' +
                    '<p class="text-secondary text-sm" style="margin-top:4px;line-height:1.45;">' + esc(r.text.length > 118 ? r.text.slice(0, 118) + '…' : r.text) + '</p>' +
                    '<div class="cell-sub">' + esc(r.id) + ' · ' + esc(ui.formatDate(r.date)) + ' · ' + r.rating + '/5 stars</div>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-header">' +
            '<div><h2 class="card-title">Priority Summary</h2><p class="card-subtitle">Distribution of ranked requirements</p></div>' +
            '<button type="button" class="btn-link" data-nav="prioritization">Prioritization ' + icon('arrowRight') + '</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="priority-bar-list">' +
              '<div class="priority-bar-row">' +
                '<div class="priority-bar-meta"><span class="font-semibold">High Priority</span><span class="text-muted">' + highPriorityFeatures.length + ' items</span></div>' +
                '<div class="progress-bar"><div class="progress-fill neg" style="width:' + Math.round((highPriorityFeatures.length / totalFeatures) * 100) + '%"></div></div>' +
              '</div>' +
              '<div class="priority-bar-row">' +
                '<div class="priority-bar-meta"><span class="font-semibold">Medium Priority</span><span class="text-muted">' + medCount + ' items</span></div>' +
                '<div class="progress-bar"><div class="progress-fill warn" style="width:' + Math.round((medCount / totalFeatures) * 100) + '%"></div></div>' +
              '</div>' +
              '<div class="priority-bar-row">' +
                '<div class="priority-bar-meta"><span class="font-semibold">Low Priority</span><span class="text-muted">' + lowCount + ' items</span></div>' +
                '<div class="progress-bar"><div class="progress-fill sage" style="width:' + Math.round((lowCount / totalFeatures) * 100) + '%"></div></div>' +
              '</div>' +
            '</div>' +
            '<div style="border-top:1px solid var(--border-subtle);margin-top:18px;padding-top:14px;">' +
              '<div class="text-sm font-semibold text-muted" style="margin-bottom:10px;text-transform:uppercase;letter-spacing:0.04em;font-size:11px;">Top Ranked Items</div>' +
              '<div class="clean-list">' +
                highPriorityFeatures.slice(0, 3).map(function (f) {
                  return '<div class="clean-list-item">' +
                    '<div><div class="cell-primary" style="font-size:13px;">' + esc(f.name) + '</div><div class="cell-sub">' + esc(f.category) + ' · ' + f.requests + ' requests</div></div>' +
                    '<span class="priority-score-pill">' + store.computePriorityScore(f).toFixed(1) + '</span>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>' +

      '<!-- Activity, Uploaded Files, Recent PRDs -->' +
      '<div class="dashboard-triple-grid">' +
        '<section class="card">' +
          '<div class="card-header"><h2 class="card-title">Recent Project Activity</h2></div>' +
          '<div class="card-body">' +
            '<div class="clean-list">' +
              s.activity.slice(0, 4).map(function (a) {
                return '<div class="clean-list-item" style="justify-content:flex-start;cursor:pointer;" data-nav="' + esc(a.route) + '">' +
                  '<span class="activity-dot ' + esc(a.tone || '') + '"></span>' +
                  '<div><div class="text-sm font-semibold" style="font-weight:500;">' + esc(a.text) + '</div><div class="cell-sub">' + esc(a.time) + '</div></div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-header">' +
            '<h2 class="card-title">Recent Uploaded Files</h2>' +
            '<button type="button" class="btn-link" data-nav="upload">Manage</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="clean-list">' +
              s.uploadedFiles.slice(0, 3).map(function (f) {
                return '<div class="clean-list-item" style="justify-content:flex-start;">' +
                  '<span class="item-icon-box">' + icon(f.type === 'CSV' || f.type === 'XLSX' ? 'fileSpreadsheet' : 'file') + '</span>' +
                  '<div style="flex:1;min-width:0;">' +
                    '<div class="cell-primary" style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(f.name) + '</div>' +
                    '<div class="cell-sub">' + esc(f.type) + ' · ' + esc(f.size) + (f.rows ? ' · ' + f.rows + ' rows' : '') + '</div>' +
                  '</div>' +
                  ui.statusBadge(f.status) +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-header">' +
            '<h2 class="card-title">Recent Generated PRDs</h2>' +
            '<button type="button" class="btn-link" data-nav="prd">Open</button>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="clean-list">' +
              s.prds.slice(0, 3).map(function (p) {
                return '<div class="clean-list-item" style="justify-content:flex-start;cursor:pointer;" data-open-prd="' + esc(p.id) + '">' +
                  '<span class="item-icon-box">' + icon('prd') + '</span>' +
                  '<div style="flex:1;min-width:0;">' +
                    '<div class="cell-primary" style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(p.productName) + '</div>' +
                    '<div class="cell-sub">' + esc(p.version) + ' · Updated ' + esc(ui.formatDate(p.updated)) + '</div>' +
                  '</div>' +
                  ui.statusBadge(p.status) +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>';

    // Render the 2 charts
    window.PMCopilot.charts.renderTrendChart('dash-trend-chart', s.trendData);
    window.PMCopilot.charts.renderSentimentDonut('dash-sentiment-donut', stats);

    container.querySelectorAll('[data-open-prd]').forEach(function (el) {
      el.addEventListener('click', function () {
        store.ui.activePrdId = el.getAttribute('data-open-prd');
        store.ui.prdDraft = null;
        window.PMCopilot.navigate('prd');
      });
    });
  };

  /* --------------------------------------------------------------------------
     2. UPLOAD FEEDBACK
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.upload = function (container) {
    const s = store.state;
    const sampleRows = ui.parseCsv(window.PMCopilot.SAMPLE_CSV).rows.slice(0, 3);

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('database') + ' Data Ingestion</span>' +
          '<h1 class="page-title">Upload Customer Feedback</h1>' +
          '<p class="page-subtitle">Upload CSV datasets or supporting feedback files for sentiment analysis, theme extraction, and feature discovery. CSV is the recommended primary dataset format.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-download-sample-top">' + icon('download') + ' Download Sample CSV</button>' +
        '</div>' +
      '</div>' +

      '<div class="upload-layout">' +
        '<div>' +
          '<div class="card">' +
            '<div class="card-body">' +
              '<div class="dropzone" id="upload-dropzone" tabindex="0" role="button" aria-label="Drag and drop files here or click to browse">' +
                '<input type="file" id="upload-file-input" accept=".csv,.xlsx,.pdf,.docx,.txt" multiple hidden />' +
                '<div class="dropzone-icon">' + icon('upload') + '</div>' +
                '<h3>Drag and drop your feedback files here</h3>' +
                '<p>Upload one or multiple files directly in your browser. CSV datasets are parsed instantly for preview and insight import.</p>' +
                '<button type="button" class="btn btn-primary" id="btn-browse-files">' + icon('plus') + ' Browse Files</button>' +
                '<div class="file-type-pills">' +
                  '<span class="file-pill primary">CSV (Primary)</span>' +
                  '<span class="file-pill">.xlsx</span>' +
                  '<span class="file-pill">.pdf</span>' +
                  '<span class="file-pill">.docx</span>' +
                  '<span class="file-pill">.txt</span>' +
                '</div>' +
              '</div>' +

              '<div class="sample-dataset-banner">' +
                '<div>' +
                  '<div class="font-semibold text-forest" style="font-size:13.5px;">Don\'t have customer feedback?</div>' +
                  '<p class="text-secondary text-sm" style="margin-top:2px;">Don\'t have customer feedback? Download a sample CSV or upload your own dataset.</p>' +
                '</div>' +
                '<button type="button" class="btn btn-sage btn-sm" id="btn-download-sample-banner">' + icon('download') + ' Download Sample CSV</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><h2 class="card-title">What can you upload?</h2></div>' +
          '<div class="card-body">' +
            '<div class="guidance-list">' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>Customer product reviews</span></div>' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>E-commerce feedback datasets</span></div>' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>App reviews (iOS App Store & Google Play)</span></div>' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>Customer complaints & support tickets</span></div>' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>Survey responses (CSAT / NPS exports)</span></div>' +
              '<div class="guidance-item">' + icon('checkCircle') + '<span>Product feedback reports</span></div>' +
            '</div>' +
            '<div style="border-top:1px solid var(--border-subtle);margin-top:16px;padding-top:14px;">' +
              '<div class="font-semibold text-sm" style="margin-bottom:8px;">Required Sample CSV Format</div>' +
              '<div class="code-columns">review_id, product_name, review_text, rating, date</div>' +
              '<p class="form-hint mt-2">Only one file type is required. Uploading a valid CSV unlocks instant row preview and direct import into Customer Insights.</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- Sample CSV Preview Table -->' +
      '<section class="card mb-4">' +
        '<div class="card-header">' +
          '<div><h2 class="card-title">Sample CSV Structure Preview</h2><p class="card-subtitle">Example rows matching the required schema</p></div>' +
          '<span class="badge badge-sage">5 Required Columns</span>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table class="data-table">' +
            '<thead><tr><th>review_id</th><th>product_name</th><th>review_text</th><th>rating</th><th>date</th></tr></thead>' +
            '<tbody>' +
              sampleRows.map(function (r) {
                return '<tr>' +
                  '<td class="font-semibold">' + esc(r.review_id) + '</td>' +
                  '<td>' + esc(r.product_name) + '</td>' +
                  '<td style="max-width:440px;">' + esc(r.review_text) + '</td>' +
                  '<td>' + ui.renderStars(r.rating) + '</td>' +
                  '<td style="white-space:nowrap;">' + esc(r.date) + '</td>' +
                '</tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>' +

      '<!-- Uploaded Files List -->' +
      '<section class="card">' +
        '<div class="card-header">' +
          '<div><h2 class="card-title">Uploaded Files</h2><p class="card-subtitle">' + s.uploadedFiles.length + ' file(s) in current workspace</p></div>' +
        '</div>' +
        '<div id="uploaded-files-list">' +
          (s.uploadedFiles.length
            ? s.uploadedFiles.map(function (f) {
                return '<div class="upload-file-row" data-file-id="' + esc(f.id) + '">' +
                  '<span class="item-icon-box">' + icon(f.type === 'CSV' || f.type === 'XLSX' ? 'fileSpreadsheet' : 'file') + '</span>' +
                  '<div class="upload-file-info">' +
                    '<div class="upload-file-name">' + esc(f.name) + '</div>' +
                    '<div class="upload-file-meta">' +
                      '<span class="badge badge-neutral">' + esc(f.type) + '</span>' +
                      '<span>' + esc(f.size) + '</span>' +
                      (f.rows ? '<span>' + f.rows + ' rows</span>' : '') +
                      '<span>Uploaded ' + esc(ui.formatDate(f.date)) + '</span>' +
                    '</div>' +
                  '</div>' +
                  '<div class="upload-progress-wrap">' +
                    '<div class="flex justify-between text-sm"><span class="text-muted">Progress</span><span class="font-semibold">' + f.progress + '%</span></div>' +
                    '<div class="progress-bar"><div class="progress-fill ' + (f.progress >= 100 ? 'pos' : '') + '" style="width:' + f.progress + '%"></div></div>' +
                  '</div>' +
                  '<div>' + ui.statusBadge(f.status) + '</div>' +
                  '<div class="table-actions">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-preview-file="' + esc(f.id) + '">' + icon('eye') + ' Preview</button>' +
                    '<button type="button" class="btn btn-danger btn-sm" data-remove-file="' + esc(f.id) + '" aria-label="Remove file">' + icon('trash') + '</button>' +
                  '</div>' +
                '</div>';
              }).join('')
            : ui.emptyState('upload', 'No files uploaded yet', 'Drag and drop a CSV, Excel, PDF, DOCX, or TXT file above, or download the sample CSV to test.')
          ) +
        '</div>' +
      '</section>';

    // Bind sample downloads
    document.getElementById('btn-download-sample-top').addEventListener('click', ui.downloadSampleCsv);
    document.getElementById('btn-download-sample-banner').addEventListener('click', ui.downloadSampleCsv);

    // Drag & Drop + File Browse
    const dropzone = document.getElementById('upload-dropzone');
    const fileInput = document.getElementById('upload-file-input');
    const allowedExt = ['csv', 'xlsx', 'pdf', 'docx', 'txt'];

    document.getElementById('btn-browse-files').addEventListener('click', function (e) {
      e.stopPropagation();
      fileInput.click();
    });
    dropzone.addEventListener('click', function () { fileInput.click(); });
    dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
    });

    ['dragenter', 'dragover'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) {
        e.preventDefault();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone.addEventListener('drop', function (e) {
      handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', function () {
      handleFiles(fileInput.files);
      fileInput.value = '';
    });

    function handleFiles(fileList) {
      const files = Array.prototype.slice.call(fileList || []);
      if (!files.length) return;

      files.forEach(function (file) {
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (allowedExt.indexOf(ext) === -1) {
          ui.toast('Unsupported file format', file.name + ' is not supported. Please upload CSV, XLSX, PDF, DOCX, or TXT.', 'error');
          return;
        }

        const newId = 'file-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        const typeLabel = ext.toUpperCase();
        const entry = {
          id: newId,
          name: file.name,
          type: typeLabel,
          size: ui.formatBytes(file.size),
          rows: null,
          date: new Date().toISOString().slice(0, 10),
          status: 'Uploading',
          progress: 12,
          previewText: 'File metadata captured locally:\nName: ' + file.name + '\nSize: ' + ui.formatBytes(file.size) + '\nType: ' + typeLabel + '\n\nConnect your backend pipeline to extract full binary text from ' + typeLabel + ' documents.'
        };

        // Read CSV or TXT directly in browser
        if (ext === 'csv' || ext === 'txt') {
          const reader = new FileReader();
          reader.onload = function (evt) {
            const text = String(evt.target.result || '');
            entry.previewText = text.slice(0, 12000);
            if (ext === 'csv') {
              const parsed = ui.parseCsv(text);
              entry.rows = parsed.rows.length;
            }
            const linkedDoc = s.documents.find(function (d) { return d.sourceId === entry.id; });
            if (linkedDoc) linkedDoc.content = entry.previewText;
            store.save();
          };
          reader.readAsText(file);
        }

        s.uploadedFiles.unshift(entry);
        store.save();
        window.PMCopilot.views.upload(container);

        // Smooth upload progress animation
        const timer = setInterval(function () {
          const target = s.uploadedFiles.find(function (x) { return x.id === newId; });
          if (!target) { clearInterval(timer); return; }
          target.progress = Math.min(100, target.progress + 22);
          if (target.progress >= 100) {
            clearInterval(timer);
            target.status = ext === 'csv' || ext === 'xlsx' ? 'Processed' : 'Ready';
            s.documents.unshift({
              id: 'doc-' + Date.now() + '-' + Math.floor(Math.random() * 100),
              name: target.name,
              type: typeLabel === 'CSV' ? 'CSV Dataset' : typeLabel === 'XLSX' ? 'Excel Dataset' : typeLabel + ' Document',
              category: (typeLabel === 'CSV' || typeLabel === 'XLSX') ? 'Dataset' : 'Report',
              date: target.date,
              size: target.size,
              status: target.status,
              sourceId: target.id,
              content: target.previewText
            });
            store.addActivity('Uploaded ' + target.name + (target.rows ? ' (' + target.rows + ' rows)' : ''), 'sage', 'upload');
            store.save();
            ui.toast('Upload complete', target.name + ' is ready for preview and analysis.');
          }
          if (window.PMCopilot.currentRoute === 'upload') {
            window.PMCopilot.views.upload(document.getElementById('main-content'));
          }
        }, 280);
      });
    }

    // Preview buttons
    container.querySelectorAll('[data-preview-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const f = s.uploadedFiles.find(function (x) { return x.id === btn.getAttribute('data-preview-file'); });
        if (!f) return;

        let bodyHtml = '';
        let importBtnHtml = '';
        if (f.type === 'CSV' && f.previewText) {
          const parsed = ui.parseCsv(f.previewText);
          if (parsed.headers.length && parsed.rows.length) {
            bodyHtml =
              '<p class="text-sm text-secondary mb-3">Showing first ' + Math.min(parsed.rows.length, 8) + ' of ' + parsed.rows.length + ' parsed row(s).</p>' +
              '<div class="table-wrap" style="border:1px solid var(--border);border-radius:8px;">' +
                '<table class="data-table"><thead><tr>' +
                  parsed.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
                '</tr></thead><tbody>' +
                  parsed.rows.slice(0, 8).map(function (row) {
                    return '<tr>' + parsed.headers.map(function (h) {
                      return '<td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;">' + esc(row[h]) + '</td>';
                    }).join('') + '</tr>';
                  }).join('') +
                '</tbody></table></div>';
            if (parsed.headers.indexOf('review_text') !== -1) {
              importBtnHtml = '<button type="button" class="btn btn-sage" id="btn-import-csv-reviews">' + icon('plus') + ' Import into Customer Insights</button>';
            }
          } else {
            bodyHtml = '<pre class="preview-pre">' + esc(f.previewText) + '</pre>';
          }
        } else {
          bodyHtml = '<pre class="preview-pre">' + esc(f.previewText || 'No preview content available.') + '</pre>';
        }

        ui.openModal({
          title: f.name,
          subtitle: f.type + ' · ' + f.size + ' · Status: ' + f.status,
          size: 'lg',
          bodyHtml: bodyHtml,
          footerHtml:
            importBtnHtml +
            '<button type="button" class="btn btn-secondary" id="preview-close">Close</button>',
          onMount: function () {
            document.getElementById('preview-close').addEventListener('click', ui.closeModal);
            const impBtn = document.getElementById('btn-import-csv-reviews');
            if (impBtn) {
              impBtn.addEventListener('click', function () {
                const parsed = ui.parseCsv(f.previewText);
                let added = 0;
                parsed.rows.forEach(function (row, idx) {
                  const id = row.review_id || ('IMP-' + Date.now() + '-' + idx);
                  if (s.reviews.some(function (r) { return r.id === id; })) return;
                  const rating = Math.max(1, Math.min(5, Number(row.rating) || 3));
                  const sentiment = rating >= 4 ? 'Positive' : rating <= 2 ? 'Negative' : 'Neutral';
                  s.reviews.unshift({
                    id: id,
                    product: row.product_name || 'Imported Product',
                    text: row.review_text || '',
                    rating: rating,
                    sentiment: sentiment,
                    confidence: 85,
                    date: row.date || new Date().toISOString().slice(0, 10),
                    customer: 'Dataset Import',
                    source: f.name,
                    themes: sentiment === 'Negative' ? ['Poor User Experience'] : ['Customer Satisfaction']
                  });
                  added++;
                });
                store.addActivity('Imported ' + added + ' review(s) from ' + f.name, 'forest', 'insights');
                store.save();
                ui.closeModal();
                ui.toast('Import complete', added > 0 ? added + ' new review(s) added to Customer Insights.' : 'All rows from this file already exist in Customer Insights.');
              });
            }
          }
        });
      });
    });

    // Remove buttons
    container.querySelectorAll('[data-remove-file]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-remove-file');
        const target = s.uploadedFiles.find(function (x) { return x.id === id; });
        if (!target) return;
        ui.confirmAction({
          title: 'Remove uploaded file?',
          message: 'Remove "' + target.name + '" from your uploaded files list? This will only affect the frontend workspace.',
          confirmLabel: 'Remove File',
          danger: true,
          onConfirm: function () {
            s.uploadedFiles = s.uploadedFiles.filter(function (x) { return x.id !== id; });
            s.documents = s.documents.filter(function (d) { return d.sourceId !== id; });
            store.save();
            ui.toast('File removed', target.name + ' has been removed.');
            window.PMCopilot.views.upload(container);
          }
        });
      });
    });
  };

  /* --------------------------------------------------------------------------
     3. CUSTOMER INSIGHTS
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.insights = function (container) {
    const s = store.state;
    const stats = getProjectReviewsStats();
    const csatPct = Math.round(((stats.positive + stats.neutral * 0.5) / Math.max(stats.total, 1)) * 100);

    const filtered = s.reviews.filter(function (r) {
      const q = local.insightSearch.trim().toLowerCase();
      const matchesQ = !q ||
        r.text.toLowerCase().indexOf(q) !== -1 ||
        r.product.toLowerCase().indexOf(q) !== -1 ||
        r.id.toLowerCase().indexOf(q) !== -1 ||
        (r.customer || '').toLowerCase().indexOf(q) !== -1;
      const matchesSent = local.insightSentiment === 'All' || r.sentiment === local.insightSentiment;
      const matchesRating = local.insightRating === 'All' || String(r.rating) === local.insightRating;
      return matchesQ && matchesSent && matchesRating;
    });

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('insights') + ' Feedback Intelligence</span>' +
          '<h1 class="page-title">Customer Insights</h1>' +
          '<p class="page-subtitle">Explore analysed customer reviews with sentiment classification, ratings, and linked product themes.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-export-insights">' + icon('download') + ' Export Filtered CSV</button>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Total Reviews Analysed</span><span class="kpi-icon">' + icon('insights') + '</span></div>' +
          '<div class="kpi-value">' + stats.total + '</div>' +
          '<div class="kpi-meta">Avg rating: ' + stats.avgRating + ' / 5.0</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Positive Feedback</span><span class="kpi-icon pos">' + icon('smile') + '</span></div>' +
          '<div class="kpi-value">' + stats.positive + '</div>' +
          '<div class="kpi-meta"><span class="kpi-trend-up">' + Math.round((stats.positive / Math.max(stats.total, 1)) * 100) + '%</span> positive share</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Negative Feedback</span><span class="kpi-icon neg">' + icon('frown') + '</span></div>' +
          '<div class="kpi-value">' + stats.negative + '</div>' +
          '<div class="kpi-meta"><span class="kpi-trend-down">' + Math.round((stats.negative / Math.max(stats.total, 1)) * 100) + '%</span> negative share</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">Satisfaction Overview</span><span class="kpi-icon">' + icon('trendingUp') + '</span></div>' +
          '<div class="kpi-value">' + csatPct + '%</div>' +
          '<div class="progress-bar"><div class="progress-fill pos" style="width:' + csatPct + '%"></div></div>' +
        '</div>' +
      '</div>' +

      '<section class="card">' +
        '<div class="card-header">' +
          '<div class="toolbar-group">' +
            '<div class="input-wrap">' +
              icon('search') +
              '<input type="text" class="input input-with-icon" id="insights-search" placeholder="Search review text, product, ID..." value="' + esc(local.insightSearch) + '" />' +
            '</div>' +
            '<select class="select" id="insights-sentiment">' +
              ['All', 'Positive', 'Neutral', 'Negative'].map(function (v) {
                return '<option value="' + v + '"' + (local.insightSentiment === v ? ' selected' : '') + '>' + (v === 'All' ? 'All Sentiments' : v) + '</option>';
              }).join('') +
            '</select>' +
            '<select class="select" id="insights-rating">' +
              ['All', '5', '4', '3', '2', '1'].map(function (v) {
                return '<option value="' + v + '"' + (local.insightRating === v ? ' selected' : '') + '>' + (v === 'All' ? 'All Ratings' : v + ' Stars') + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<span class="text-sm text-muted">Showing <strong>' + filtered.length + '</strong> of ' + s.reviews.length + ' reviews</span>' +
        '</div>' +

        (filtered.length
          ? '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Review</th><th>Product</th><th>Sentiment</th><th>Rating</th><th>Date</th><th style="text-align:right;">Details</th></tr></thead>' +
              '<tbody>' +
                filtered.map(function (r) {
                  return '<tr class="clickable" data-review-id="' + esc(r.id) + '">' +
                    '<td style="max-width:420px;">' +
                      '<div class="cell-primary" style="font-weight:500;">' + esc(r.text.length > 105 ? r.text.slice(0, 105) + '…' : r.text) + '</div>' +
                      '<div class="cell-sub">' + esc(r.id) + ' · ' + esc(r.customer || 'Customer') + ' · ' + esc(r.source || 'App') + '</div>' +
                    '</td>' +
                    '<td style="white-space:nowrap;">' + esc(r.product) + '</td>' +
                    '<td>' + ui.sentimentBadge(r.sentiment) + '</td>' +
                    '<td style="white-space:nowrap;">' + ui.renderStars(r.rating) + '</td>' +
                    '<td style="white-space:nowrap;" class="text-secondary">' + esc(ui.formatDate(r.date)) + '</td>' +
                    '<td style="text-align:right;"><button type="button" class="btn btn-secondary btn-sm" data-open-review="' + esc(r.id) + '">View</button></td>' +
                  '</tr>';
                }).join('') +
              '</tbody></table></div>'
          : ui.emptyState('search', 'No matching reviews', 'Try clearing your search or adjusting the sentiment and rating filters.')
        ) +
      '</section>';

    const searchInput = document.getElementById('insights-search');
    searchInput.addEventListener('input', function () {
      local.insightSearch = searchInput.value;
      const pos = searchInput.selectionStart;
      window.PMCopilot.views.insights(container);
      const next = document.getElementById('insights-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    document.getElementById('insights-sentiment').addEventListener('change', function (e) {
      local.insightSentiment = e.target.value;
      window.PMCopilot.views.insights(container);
    });
    document.getElementById('insights-rating').addEventListener('change', function (e) {
      local.insightRating = e.target.value;
      window.PMCopilot.views.insights(container);
    });

    document.getElementById('btn-export-insights').addEventListener('click', function () {
      const header = 'review_id,product_name,review_text,rating,sentiment,date';
      const lines = filtered.map(function (r) {
        return [r.id, r.product, '"' + r.text.replace(/"/g, '""') + '"', r.rating, r.sentiment, r.date].join(',');
      });
      ui.downloadFile('customer_insights_export.csv', [header].concat(lines).join('\n'), 'text/csv;charset=utf-8');
      ui.toast('CSV exported', filtered.length + ' customer review(s) downloaded.');
    });

    function openReviewModal(id) {
      const r = s.reviews.find(function (x) { return x.id === id; });
      if (!r) return;
      ui.openModal({
        title: 'Review Details — ' + r.id,
        subtitle: r.product + ' · ' + ui.formatDate(r.date) + ' · ' + (r.source || 'App Review'),
        bodyHtml:
          '<div class="flex items-center justify-between gap-2 mb-4" style="flex-wrap:wrap;">' +
            '<div class="flex items-center gap-2">' + ui.sentimentBadge(r.sentiment) + '<span class="badge badge-sage">AI Confidence: ' + (r.confidence || 90) + '%</span></div>' +
            ui.renderStars(r.rating) +
          '</div>' +
          '<div class="evidence-quote"><p>' + esc(r.text) + '</p><div class="evidence-quote-meta"><span>Customer: ' + esc(r.customer || 'Anonymous') + '</span><span>Rating: ' + r.rating + ' / 5</span></div></div>' +
          '<div class="mt-4">' +
            '<div class="form-label mb-2">Extracted Themes</div>' +
            '<div class="flex gap-2" style="flex-wrap:wrap;margin-top:6px;">' +
              ((r.themes && r.themes.length) ? r.themes.map(function (t) { return '<span class="badge badge-neutral">' + esc(t) + '</span>'; }).join('') : '<span class="text-muted text-sm">None assigned</span>') +
            '</div>' +
          '</div>',
        footerHtml:
          '<button type="button" class="btn btn-sage" id="btn-flag-review">' + icon('review') + ' Flag for Human Review</button>' +
          '<button type="button" class="btn btn-secondary" id="modal-ok-close">Close</button>',
        onMount: function () {
          document.getElementById('modal-ok-close').addEventListener('click', ui.closeModal);
          document.getElementById('btn-flag-review').addEventListener('click', function () {
            const exists = s.reviewQueue.some(function (q) { return q.title.indexOf(r.id) !== -1; });
            if (!exists) {
              s.reviewQueue.unshift({
                id: 'hr-' + Date.now(),
                type: 'Problem',
                title: 'Customer Review Escalation (' + r.id + ')',
                description: r.text.slice(0, 140) + (r.text.length > 140 ? '…' : ''),
                suggestedPriority: r.rating <= 2 ? 'High' : 'Medium',
                status: 'Pending',
                confidence: r.confidence || 88,
                evidence: r.id + ': "' + r.text + '"',
                comments: []
              });
              store.addActivity('Flagged review ' + r.id + ' for Human Review', 'warn', 'human-review');
              store.save();
              window.PMCopilot.updateSidebarBadges();
            }
            ui.closeModal();
            ui.toast('Added to Human Review', r.id + ' is now queued for Product Manager review.');
          });
        }
      });
    }

    container.querySelectorAll('[data-review-id]').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openReviewModal(row.getAttribute('data-review-id'));
      });
    });
    container.querySelectorAll('[data-open-review]').forEach(function (btn) {
      btn.addEventListener('click', function () { openReviewModal(btn.getAttribute('data-open-review')); });
    });
  };

  /* --------------------------------------------------------------------------
     4. THEME ANALYSIS (Theme Extraction Agent)
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.themes = function (container) {
    const s = store.state;
    const mode = store.ui.themeViewMode || 'cards';

    const filtered = s.themes.filter(function (t) {
      const q = local.themeSearch.trim().toLowerCase();
      const mQ = !q || t.name.toLowerCase().indexOf(q) !== -1 || t.description.toLowerCase().indexOf(q) !== -1;
      const mS = local.themeSentiment === 'All' || t.sentiment === local.themeSentiment;
      return mQ && mS;
    }).slice().sort(function (a, b) {
      if (local.themeSort === 'name') return a.name.localeCompare(b.name);
      return b.mentions - a.mentions;
    });

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('sparkles') + ' Theme Extraction Agent</span>' +
          '<h1 class="page-title">Theme Analysis</h1>' +
          '<p class="page-subtitle">Recurring customer problems and praise topics clustered automatically from feedback data.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-rerun-themes">' + icon('refresh') + ' Re-run Extraction</button>' +
        '</div>' +
      '</div>' +

      '<div class="agent-banner">' +
        '<div class="agent-banner-main">' +
          '<span class="agent-banner-icon">' + icon('themes') + '</span>' +
          '<div>' +
            '<h3>' + s.themes.length + ' themes extracted across customer feedback</h3>' +
            '<p>Top recurring pain point: <strong>Payment Failures & Checkout Errors</strong> (84 mentions). Rising fastest: <strong>Login & Authentication Issues</strong> (+24% MoM).</p>' +
          '</div>' +
        '</div>' +
        '<span class="badge badge-positive"><span class="badge-dot"></span>Agent Idle · Up to date</span>' +
      '</div>' +

      '<div class="toolbar">' +
        '<div class="toolbar-group">' +
          '<div class="input-wrap">' + icon('search') + '<input type="text" class="input input-with-icon" id="themes-search" placeholder="Search themes..." value="' + esc(local.themeSearch) + '" /></div>' +
          '<select class="select" id="themes-sentiment">' +
            ['All', 'Negative', 'Neutral', 'Positive'].map(function (v) {
              return '<option value="' + v + '"' + (local.themeSentiment === v ? ' selected' : '') + '>' + (v === 'All' ? 'All Sentiments' : v) + '</option>';
            }).join('') +
          '</select>' +
          '<select class="select" id="themes-sort">' +
            '<option value="mentions"' + (local.themeSort === 'mentions' ? ' selected' : '') + '>Sort: Most Mentions</option>' +
            '<option value="name"' + (local.themeSort === 'name' ? ' selected' : '') + '>Sort: Name (A–Z)</option>' +
          '</select>' +
        '</div>' +
        '<div class="tabs">' +
          '<button type="button" class="tab-btn' + (mode === 'cards' ? ' active' : '') + '" data-theme-view="cards">' + icon('grid') + ' Cards</button>' +
          '<button type="button" class="tab-btn' + (mode === 'table' ? ' active' : '') + '" data-theme-view="table">' + icon('list') + ' Table</button>' +
        '</div>' +
      '</div>' +

      (filtered.length
        ? (mode === 'cards'
            ? '<div class="themes-grid">' + filtered.map(function (t) {
                return '<article class="card card-interactive theme-card">' +
                  '<div class="theme-card-head">' +
                    '<div>' +
                      '<div class="flex items-center gap-2 mb-1">' + ui.sentimentBadge(t.sentiment) + '<span class="badge badge-neutral">' + esc(t.severity) + ' Severity</span></div>' +
                      '<h3 class="theme-title" style="margin-top:8px;">' + esc(t.name) + '</h3>' +
                    '</div>' +
                    '<div style="text-align:right;flex-shrink:0;">' +
                      '<div style="font-family:var(--font-display);font-size:22px;font-weight:700;color:var(--forest);line-height:1;">' + t.mentions + '</div>' +
                      '<div class="cell-sub">mentions</div>' +
                    '</div>' +
                  '</div>' +
                  '<p class="theme-desc">' + esc(t.description) + '</p>' +
                  '<div class="theme-keywords">' + t.keywords.map(function (k) { return '<span class="keyword-chip">' + esc(k) + '</span>'; }).join('') + '</div>' +
                  '<div class="theme-meta-row">' +
                    '<span class="text-sm text-muted">Trend: <strong style="color:' + (t.trend.startsWith('+') && t.sentiment === 'Negative' ? 'var(--neg-text)' : 'var(--pos-text)') + ';">' + esc(t.trend) + '</strong> vs last month</span>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-open-theme="' + esc(t.id) + '">' + icon('messageSquare') + ' Related Reviews (' + t.relatedReviewIds.length + ')</button>' +
                  '</div>' +
                '</article>';
              }).join('') + '</div>'
            : '<section class="card"><div class="table-wrap"><table class="data-table">' +
                '<thead><tr><th>Theme Name</th><th>Mentions</th><th>Sentiment</th><th>Trend</th><th style="text-align:right;">Reviews</th></tr></thead>' +
                '<tbody>' + filtered.map(function (t) {
                  return '<tr>' +
                    '<td style="max-width:440px;"><div class="cell-primary">' + esc(t.name) + '</div><div class="cell-sub">' + esc(t.description) + '</div></td>' +
                    '<td><strong>' + t.mentions + '</strong></td>' +
                    '<td>' + ui.sentimentBadge(t.sentiment) + '</td>' +
                    '<td>' + esc(t.trend) + '</td>' +
                    '<td style="text-align:right;"><button type="button" class="btn btn-secondary btn-sm" data-open-theme="' + esc(t.id) + '">View (' + t.relatedReviewIds.length + ')</button></td>' +
                  '</tr>';
                }).join('') + '</tbody></table></div></section>'
          )
        : '<div class="card">' + ui.emptyState('themes', 'No themes match your filter', 'Try clearing the search query or selecting All Sentiments.') + '</div>'
      );

    const sInput = document.getElementById('themes-search');
    sInput.addEventListener('input', function () {
      local.themeSearch = sInput.value;
      const pos = sInput.selectionStart;
      window.PMCopilot.views.themes(container);
      const next = document.getElementById('themes-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    document.getElementById('themes-sentiment').addEventListener('change', function (e) {
      local.themeSentiment = e.target.value;
      window.PMCopilot.views.themes(container);
    });
    document.getElementById('themes-sort').addEventListener('change', function (e) {
      local.themeSort = e.target.value;
      window.PMCopilot.views.themes(container);
    });
    container.querySelectorAll('[data-theme-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.ui.themeViewMode = btn.getAttribute('data-theme-view');
        window.PMCopilot.views.themes(container);
      });
    });

    document.getElementById('btn-rerun-themes').addEventListener('click', function () {
      const btn = document.getElementById('btn-rerun-themes');
      btn.disabled = true;
      btn.innerHTML = icon('refresh') + ' Analysing...';
      setTimeout(function () {
        store.addActivity('Re-ran Theme Extraction Agent on ' + s.reviews.length + ' reviews', 'sage', 'themes');
        store.save();
        ui.toast('Theme extraction complete', 'All ' + s.themes.length + ' recurring customer themes are up to date.');
        window.PMCopilot.views.themes(container);
      }, 650);
    });

    container.querySelectorAll('[data-open-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const theme = s.themes.find(function (t) { return t.id === btn.getAttribute('data-open-theme'); });
        if (!theme) return;
        const related = s.reviews.filter(function (r) { return theme.relatedReviewIds.indexOf(r.id) !== -1; });
        ui.openModal({
          title: theme.name,
          subtitle: theme.mentions + ' total mentions · ' + theme.sentiment + ' sentiment · ' + theme.trend + ' MoM',
          size: 'lg',
          bodyHtml:
            '<p class="text-secondary mb-4">' + esc(theme.description) + '</p>' +
            '<div class="form-label mb-3">Related Customer Reviews (' + related.length + ' linked samples)</div>' +
            (related.length
              ? related.map(function (r) {
                  return '<div class="evidence-quote">' +
                    '<p>' + esc(r.text) + '</p>' +
                    '<div class="evidence-quote-meta"><span>' + esc(r.id) + ' · ' + esc(r.product) + ' · ' + esc(ui.formatDate(r.date)) + '</span><span>' + r.rating + '/5 stars · ' + esc(r.sentiment) + '</span></div>' +
                  '</div>';
                }).join('')
              : '<p class="text-muted text-sm">No linked sample reviews found.</p>'),
          footerHtml:
            '<button type="button" class="btn btn-sage" id="theme-jump-features">' + icon('features') + ' Explore Related Features</button>' +
            '<button type="button" class="btn btn-secondary" id="theme-modal-close">Close</button>',
          onMount: function () {
            document.getElementById('theme-modal-close').addEventListener('click', ui.closeModal);
            document.getElementById('theme-jump-features').addEventListener('click', function () {
              ui.closeModal();
              window.PMCopilot.navigate('features');
            });
          }
        });
      });
    });
  };

  /* --------------------------------------------------------------------------
     5. FEATURE DISCOVERY (Feature Aggregation Agent)
     -------------------------------------------------------------------------- */
  window.PMCopilot.views.features = function (container) {
    const s = store.state;
    const categories = ['All'];
    s.features.forEach(function (f) {
      if (categories.indexOf(f.category) === -1) categories.push(f.category);
    });

    const filtered = s.features.filter(function (f) {
      const q = local.featureSearch.trim().toLowerCase();
      const mQ = !q || f.name.toLowerCase().indexOf(q) !== -1 || f.description.toLowerCase().indexOf(q) !== -1;
      const mC = local.featureCategory === 'All' || f.category === local.featureCategory;
      return mQ && mC;
    });

    container.innerHTML =
      '<div class="page-header">' +
        '<div class="page-title-group">' +
          '<span class="page-eyebrow">' + icon('sparkles') + ' Feature Aggregation Agent</span>' +
          '<h1 class="page-title">Feature Discovery</h1>' +
          '<p class="page-subtitle">Synthesized feature requests backed by customer complaints and wishlist evidence. Add, edit, or delete features manually.</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-primary" id="btn-add-feature">' + icon('plus') + ' Add Feature</button>' +
        '</div>' +
      '</div>' +

      '<div class="toolbar">' +
        '<div class="toolbar-group">' +
          '<div class="input-wrap">' + icon('search') + '<input type="text" class="input input-with-icon" id="features-search" placeholder="Search features..." value="' + esc(local.featureSearch) + '" /></div>' +
          '<select class="select" id="features-category">' +
            categories.map(function (c) {
              return '<option value="' + esc(c) + '"' + (local.featureCategory === c ? ' selected' : '') + '>' + (c === 'All' ? 'All Categories' : esc(c)) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<span class="text-sm text-muted">Showing <strong>' + filtered.length + '</strong> of ' + s.features.length + ' features</span>' +
      '</div>' +

      (filtered.length
        ? '<div class="features-grid">' + filtered.map(function (f) {
            const score = store.computePriorityScore(f);
            const tier = store.getPriorityTier(score);
            return '<article class="card card-interactive feature-card">' +
              '<div class="feature-card-top">' +
                '<div>' +
                  '<div class="flex items-center gap-2" style="flex-wrap:wrap;">' +
                    '<span class="badge badge-sage">' + esc(f.category) + '</span>' +
                    ui.priorityBadge(tier) +
                  '</div>' +
                  '<h3 class="feature-card-title">' + esc(f.name) + '</h3>' +
                '</div>' +
                '<div style="text-align:right;flex-shrink:0;">' +
                  '<div style="font-family:var(--font-display);font-size:21px;font-weight:700;color:var(--forest);line-height:1;">' + f.requests + '</div>' +
                  '<div class="cell-sub">requests</div>' +
                '</div>' +
              '</div>' +
              '<p class="theme-desc">' + esc(f.description) + '</p>' +
              '<div class="feature-problems">' +
                (f.problems || []).map(function (p) { return '<span class="keyword-chip">' + esc(p) + '</span>'; }).join('') +
              '</div>' +
              '<div class="feature-footer">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-evidence-feat="' + esc(f.id) + '">' + icon('eye') + ' View Evidence</button>' +
                '<div class="table-actions">' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-edit-feat="' + esc(f.id) + '">' + icon('edit') + ' Edit</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" style="color:var(--neg-text);" data-delete-feat="' + esc(f.id) + '" aria-label="Delete feature">' + icon('trash') + '</button>' +
                '</div>' +
              '</div>' +
            '</article>';
          }).join('') + '</div>'
        : '<div class="card">' + ui.emptyState('features', 'No features found', 'Try adjusting your search or add a new feature request manually.') + '</div>'
      );

    const fSearch = document.getElementById('features-search');
    fSearch.addEventListener('input', function () {
      local.featureSearch = fSearch.value;
      const pos = fSearch.selectionStart;
      window.PMCopilot.views.features(container);
      const next = document.getElementById('features-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
    document.getElementById('features-category').addEventListener('change', function (e) {
      local.featureCategory = e.target.value;
      window.PMCopilot.views.features(container);
    });

    function openFeatureFormModal(existing) {
      const isEdit = !!existing;
      const feat = existing || {
        name: '',
        description: '',
        category: 'UX & Navigation',
        requests: 1,
        problems: ['Missing Features'],
        impact: 7.5,
        businessValue: 7.0,
        effort: 'Medium',
        effortScore: 5,
        reason: 'Manually added by Product Manager.'
      };
      const allCats = ['Checkout & Payments', 'Auth & Security', 'Performance', 'UX & Navigation', 'Wishlist & Personalization', 'Fulfillment'];
      ui.openModal({
        title: isEdit ? 'Edit Feature' : 'Add Feature Manually',
        subtitle: 'Changes update both Feature Discovery and Prioritization immediately.',
        bodyHtml:
          '<form id="feature-form" class="form-grid">' +
            '<div class="form-field full">' +
              '<label class="form-label" for="ff-name">Feature Name <span class="req">*</span></label>' +
              '<input id="ff-name" class="input" value="' + esc(feat.name) + '" placeholder="e.g., Saved Address Quick Switcher" />' +
              '<span class="form-error" id="ff-name-err"></span>' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="ff-desc">Description <span class="req">*</span></label>' +
              '<textarea id="ff-desc" class="textarea" placeholder="Describe what the feature solves and how it helps customers...">' + esc(feat.description) + '</textarea>' +
              '<span class="form-error" id="ff-desc-err"></span>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-cat">Category</label>' +
              '<select id="ff-cat" class="select">' + allCats.map(function (c) { return '<option' + (feat.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-req">Customer Requests</label>' +
              '<input id="ff-req" type="number" min="1" class="input" value="' + esc(feat.requests) + '" />' +
            '</div>' +
            '<div class="form-field full">' +
              '<label class="form-label" for="ff-problems">Related Customer Problems (comma-separated)</label>' +
              '<input id="ff-problems" class="input" value="' + esc((feat.problems || []).join(', ')) + '" placeholder="e.g., Checkout Errors, Slow Performance" />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-impact">Customer Impact (1–10)</label>' +
              '<input id="ff-impact" type="number" min="1" max="10" step="0.1" class="input" value="' + esc(feat.impact) + '" />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-val">Business Value (1–10)</label>' +
              '<input id="ff-val" type="number" min="1" max="10" step="0.1" class="input" value="' + esc(feat.businessValue) + '" />' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-effort">Implementation Effort</label>' +
              '<select id="ff-effort" class="select">' +
                ['Low', 'Medium', 'High'].map(function (lv) { return '<option' + (feat.effort === lv ? ' selected' : '') + '>' + lv + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
            '<div class="form-field">' +
              '<label class="form-label" for="ff-reason">Prioritization Note</label>' +
              '<input id="ff-reason" class="input" value="' + esc(feat.reason || '') + '" />' +
            '</div>' +
          '</form>',
        footerHtml:
          '<button type="button" class="btn btn-secondary" id="ff-cancel">Cancel</button>' +
          '<button type="button" class="btn btn-primary" id="ff-save">' + (isEdit ? 'Save Changes' : 'Add Feature') + '</button>',
        onMount: function () {
          document.getElementById('ff-cancel').addEventListener('click', ui.closeModal);
          document.getElementById('ff-save').addEventListener('click', function () {
            const name = document.getElementById('ff-name').value.trim();
            const desc = document.getElementById('ff-desc').value.trim();
            document.getElementById('ff-name-err').textContent = name ? '' : 'Feature name is required.';
            document.getElementById('ff-desc-err').textContent = desc ? '' : 'Description is required.';
            if (!name || !desc) return;

            const effort = document.getElementById('ff-effort').value;
            const effortScore = effort === 'Low' ? 2 : effort === 'High' ? 8 : 5;
            const payload = {
              id: isEdit ? existing.id : 'feat-' + Date.now(),
              name: name,
              description: desc,
              category: document.getElementById('ff-cat').value,
              requests: Math.max(1, Number(document.getElementById('ff-req').value) || 1),
              problems: document.getElementById('ff-problems').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
              relatedReviewIds: isEdit ? (existing.relatedReviewIds || []) : [],
              impact: Math.max(1, Math.min(10, Number(document.getElementById('ff-impact').value) || 7)),
              businessValue: Math.max(1, Math.min(10, Number(document.getElementById('ff-val').value) || 7)),
              effort: effort,
              effortScore: effortScore,
              reason: document.getElementById('ff-reason').value.trim() || 'Added by Product Manager.'
            };

            if (isEdit) {
              const idx = s.features.findIndex(function (x) { return x.id === existing.id; });
              if (idx !== -1) s.features[idx] = payload;
              store.addActivity('Updated feature "' + payload.name + '"', 'sage', 'features');
              ui.toast('Feature updated', payload.name + ' has been saved.');
            } else {
              s.features.unshift(payload);
              store.addActivity('Added new feature "' + payload.name + '"', 'forest', 'features');
              ui.toast('Feature added', payload.name + ' added to Feature Discovery & Prioritization.');
            }
            store.save();
            ui.closeModal();
            window.PMCopilot.views.features(container);
          });
        }
      });
    }

    document.getElementById('btn-add-feature').addEventListener('click', function () { openFeatureFormModal(null); });
    container.querySelectorAll('[data-edit-feat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const f = s.features.find(function (x) { return x.id === btn.getAttribute('data-edit-feat'); });
        if (f) openFeatureFormModal(f);
      });
    });
    container.querySelectorAll('[data-delete-feat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-delete-feat');
        const f = s.features.find(function (x) { return x.id === id; });
        if (!f) return;
        ui.confirmAction({
          title: 'Delete feature?',
          message: 'Delete "' + f.name + '" from Feature Discovery and Prioritization?',
          confirmLabel: 'Delete Feature',
          danger: true,
          onConfirm: function () {
            s.features = s.features.filter(function (x) { return x.id !== id; });
            store.save();
            ui.toast('Feature deleted', f.name + ' has been removed.');
            window.PMCopilot.views.features(container);
          }
        });
      });
    });
    container.querySelectorAll('[data-evidence-feat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const f = s.features.find(function (x) { return x.id === btn.getAttribute('data-evidence-feat'); });
        if (!f) return;
        const related = s.reviews.filter(function (r) { return (f.relatedReviewIds || []).indexOf(r.id) !== -1; });
        ui.openModal({
          title: 'Evidence — ' + f.name,
          subtitle: f.category + ' · ' + f.requests + ' customer requests',
          size: 'lg',
          bodyHtml:
            '<p class="text-secondary mb-4">' + esc(f.description) + '</p>' +
            '<div class="form-label" style="margin-bottom:8px;">Customer Feedback Evidence</div>' +
            (related.length
              ? related.map(function (r) {
                  return '<div class="evidence-quote"><p>' + esc(r.text) + '</p><div class="evidence-quote-meta"><span>' + esc(r.id) + ' · ' + esc(r.product) + '</span><span>' + r.rating + '/5 stars · ' + esc(r.sentiment) + '</span></div></div>';
                }).join('')
              : '<p class="text-muted text-sm">This feature was added manually with no linked sample review quotes yet.</p>'),
          footerHtml:
            '<button type="button" class="btn btn-primary" id="ev-send-prd">' + icon('prd') + ' Draft PRD</button>' +
            '<button type="button" class="btn btn-secondary" id="ev-close">Close</button>',
          onMount: function () {
            document.getElementById('ev-close').addEventListener('click', ui.closeModal);
            document.getElementById('ev-send-prd').addEventListener('click', function () {
              store.ui.prdDraft = {
                productName: f.name,
                version: 'v1.0',
                status: 'Draft',
                priority: store.getPriorityTier(store.computePriorityScore(f)),
                updated: new Date().toISOString().slice(0, 10),
                overview: f.description,
                problemStatement: 'Driven by ' + f.requests + ' customer requests tied to: ' + (f.problems || []).join(', ') + '.',
                targetUsers: 'Active mobile and web customers impacted by ' + f.category.toLowerCase() + ' friction.',
                businessObjectives: '- ' + f.reason,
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
      });
    });
  };
})();
