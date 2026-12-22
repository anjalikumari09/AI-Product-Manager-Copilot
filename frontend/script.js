/* ============================================================================
   AI Product Manager Copilot — Simple, Beginner-Friendly Frontend Logic
   Uses clean sample data (no backend changes required).
   ============================================================================ */

/* -------- Sample Dataset (CSV) -------- */
const SAMPLE_CSV = [
  "review_id,product_name,review_text,rating,date",
  'REV-101,ShopEase App,"Payment timed out during UPI checkout and deducted money before failing.",1,2026-12-18',
  'REV-102,ShopEase App,"OTP login takes too long on iOS and logs me out randomly.",2,2026-12-17',
  'REV-103,ShopEase App,"Love the eco-friendly packaging and fast delivery updates.",5,2026-12-17',
  'REV-104,ShopEase App,"Search filters reset every time I go back from a product page.",2,2026-12-16',
  'REV-105,ShopEase App,"App freezes for a few seconds when scrolling through my wishlist.",2,2026-12-15',
  'REV-106,ShopEase App,"Please add price-drop alerts and saved size profiles.",4,2026-12-14',
  'REV-107,Running Shoes,"Sizing chart was slightly narrow, though exchange pickup worked fine.",3,2026-12-13',
  'REV-108,Desk Lamp,"Bright glare-free light and solid quality. Very happy with it.",5,2026-12-12'
].join("\n");

/* -------- Sample Application Data -------- */
const state = {
  currentPage: "dashboard",
  sentimentFilter: "All",
  sentimentSearch: "",
  featureSearch: "",
  priorityFilter: "All",
  reviewMessage: "",
  selectedPrdFeatureId: "f1",

  uploadedFiles: [
    {
      id: "file-1",
      name: "customer_reviews_december.csv",
      type: "CSV",
      size: "142 KB",
      date: "2026-12-18",
      progress: 100,
      canPreview: true,
      status: "Sample dataset (local)",
      preview: SAMPLE_CSV
    },
    {
      id: "file-2",
      name: "product_survey_q4.xlsx",
      type: "XLSX",
      size: "680 KB",
      date: "2026-12-15",
      progress: 100,
      canPreview: false,
      status: "Sample metadata (waiting for backend)",
      preview: "Sample Excel metadata record."
    }
  ],
  uploadFeedback: null,

  reviews: [
    {
      id: "REV-101",
      product: "ShopEase App",
      text: "Payment timed out during UPI checkout and deducted money before failing. Very stressful experience.",
      rating: 1,
      sentiment: "Negative",
      date: "2026-12-18"
    },
    {
      id: "REV-102",
      product: "ShopEase App",
      text: "OTP login takes over two minutes on iOS and logs me out after adding items to the cart.",
      rating: 2,
      sentiment: "Negative",
      date: "2026-12-17"
    },
    {
      id: "REV-103",
      product: "ShopEase App",
      text: "Love the clean interface, eco-friendly packaging, and accurate delivery notifications.",
      rating: 5,
      sentiment: "Positive",
      date: "2026-12-17"
    },
    {
      id: "REV-104",
      product: "ShopEase App",
      text: "Search filters reset every time I go back from a product page. Hard to compare items.",
      rating: 2,
      sentiment: "Negative",
      date: "2026-12-16"
    },
    {
      id: "REV-105",
      product: "ShopEase App",
      text: "App freezes for a few seconds when scrolling through wishlist items on Android.",
      rating: 2,
      sentiment: "Negative",
      date: "2026-12-15"
    },
    {
      id: "REV-106",
      product: "ShopEase App",
      text: "Please add price-drop alerts and saved size profiles so I do not filter every time.",
      rating: 4,
      sentiment: "Positive",
      date: "2026-12-14"
    },
    {
      id: "REV-107",
      product: "Running Shoes",
      text: "Sizing chart was slightly narrow, though the doorstep exchange pickup worked smoothly.",
      rating: 3,
      sentiment: "Neutral",
      date: "2026-12-13"
    },
    {
      id: "REV-108",
      product: "Desk Lamp",
      text: "Bright glare-free light and solid build quality. Arrived a day early.",
      rating: 5,
      sentiment: "Positive",
      date: "2026-12-12"
    },
    {
      id: "REV-109",
      product: "ShopEase App",
      text: "Coupons fail silently with no message explaining why the discount was not applied.",
      rating: 2,
      sentiment: "Negative",
      date: "2026-12-11"
    },
    {
      id: "REV-110",
      product: "ShopEase App",
      text: "Order tracking works well, though invoice downloads are buried deep in account menus.",
      rating: 3,
      sentiment: "Neutral",
      date: "2026-12-10"
    },
    {
      id: "REV-111",
      product: "Travel Backpack",
      text: "Sturdy zippers and padded laptop sleeve. Very satisfied with the purchase.",
      rating: 5,
      sentiment: "Positive",
      date: "2026-12-09"
    },
    {
      id: "REV-112",
      product: "ShopEase App",
      text: "Delivery was rescheduled twice without sending any SMS or push alert.",
      rating: 1,
      sentiment: "Negative",
      date: "2026-12-08"
    }
  ],

  themes: [
    {
      id: "t1",
      name: "Payment Failures & Checkout Errors",
      description: "UPI timeouts, failed payment deductions, and silent coupon error messages.",
      mentions: 42,
      type: "Problem",
      reviewIds: ["REV-101", "REV-109"]
    },
    {
      id: "t2",
      name: "Login & OTP Issues",
      description: "Delayed OTP delivery on iOS and unexpected session logouts.",
      mentions: 31,
      type: "Problem",
      reviewIds: ["REV-102"]
    },
    {
      id: "t3",
      name: "Slow App Performance",
      description: "Brief freezes while scrolling wishlists and slow loading on Android.",
      mentions: 27,
      type: "Problem",
      reviewIds: ["REV-105"]
    },
    {
      id: "t4",
      name: "Navigation & Filter Issues",
      description: "Search filters reset when returning from product pages and invoices are hard to find.",
      mentions: 22,
      type: "Problem",
      reviewIds: ["REV-104", "REV-110"]
    },
    {
      id: "t5",
      name: "Delivery Communication",
      description: "Rescheduled deliveries without proactive notifications to customers.",
      mentions: 19,
      type: "Problem",
      reviewIds: ["REV-112"]
    },
    {
      id: "t6",
      name: "Requested New Features",
      description: "Strong demand for price-drop alerts and saved apparel size profiles.",
      mentions: 29,
      type: "Feedback Theme",
      reviewIds: ["REV-106"]
    },
    {
      id: "t7",
      name: "Product Quality & Satisfaction",
      description: "Positive feedback about product durability, packaging, and fast delivery.",
      mentions: 48,
      type: "Positive Theme",
      reviewIds: ["REV-103", "REV-108", "REV-111"]
    }
  ],

  features: [
    {
      id: "f1",
      name: "Reliable Checkout & Payment Retry",
      description: "Show clear pending payment status, safe retry button, and instant refund reference when a UPI payment times out.",
      evidence: 'REV-101: "Payment timed out during UPI checkout and deducted money before failing."',
      impact: "High",
      value: "High",
      effort: "Medium",
      priority: "High",
      status: "Pending",
      problemStatement: "Customers experience anxious payment timeouts and silent coupon failures during checkout.",
      requirements: "Idempotent payment retries\nLive pending-payment status indicator\nClear error explanation for invalid coupons",
      userStories: "As a shopper, I want to see live payment verification so that I do not pay twice.\nAs a shopper, I want clear coupon messages so that I know how to qualify for a discount.",
      acceptanceCriteria: "Timeout screen displays live status check instead of a blank error.\nRetry button reuses the same order session without duplicate orders.\nCoupon failure shows the exact unmet condition."
    },
    {
      id: "f2",
      name: "Faster Login & Biometric Sign-In",
      description: "Add Face ID / fingerprint login and backup OTP delivery to stop slow sign-ins and random logouts.",
      evidence: 'REV-102: "OTP login takes over two minutes on iOS and logs me out after adding items to the cart."',
      impact: "High",
      value: "High",
      effort: "Medium",
      priority: "High",
      status: "Pending",
      problemStatement: "Slow OTP messages and session logouts prevent repeat customers from checking out quickly.",
      requirements: "Optional biometric sign-in after first login\nLonger trusted-device session duration\nBackup OTP resend option after 20 seconds",
      userStories: "As a returning customer, I want biometric login so that I can open my account in seconds.",
      acceptanceCriteria: "Biometric sign-in completes in under 2 seconds.\nCart items remain intact during session refresh."
    },
    {
      id: "f3",
      name: "Persistent Search & Filter Memory",
      description: "Keep selected filters and scroll position when navigating back from a product detail page.",
      evidence: 'REV-104: "Search filters reset every time I go back from a product page."',
      impact: "High",
      value: "Medium",
      effort: "Low",
      priority: "High",
      status: "Approved",
      problemStatement: "Shoppers lose their selected filters when comparing multiple products, causing frustration.",
      requirements: "Save active filters in navigation state\nRestore previous scroll position on back navigation",
      userStories: "As a shopper comparing items, I want my filters preserved when pressing Back.",
      acceptanceCriteria: "Returning from a product page retains all selected category, size, and price filters."
    },
    {
      id: "f4",
      name: "Wishlist Performance Optimization",
      description: "Reduce UI lag on Android by loading wishlist items progressively and optimizing images.",
      evidence: 'REV-105: "App freezes for a few seconds when scrolling through wishlist items on Android."',
      impact: "Medium",
      value: "Medium",
      effort: "Medium",
      priority: "Medium",
      status: "Pending",
      problemStatement: "Wishlist scrolling pauses for several seconds on Android devices.",
      requirements: "Lazy-load wishlist product cards\nCompress thumbnail images for mobile networks",
      userStories: "As an Android user, I want smooth scrolling in my wishlist without freezes.",
      acceptanceCriteria: "Wishlist scrolls smoothly with no visible pause for lists of 100+ items."
    },
    {
      id: "f5",
      name: "Price-Drop Alerts & Saved Sizes",
      description: "Let customers save default clothing sizes and receive alerts when wishlisted products go on sale.",
      evidence: 'REV-106: "Please add price-drop alerts and saved size profiles so I do not filter every time."',
      impact: "Medium",
      value: "High",
      effort: "Medium",
      priority: "Medium",
      status: "Pending",
      problemStatement: "Users repeat the same size filtering every visit and miss discounts on wishlisted products.",
      requirements: "Saved size preferences inside user profile\nOpt-in alert toggle on wishlist items",
      userStories: "As a frequent buyer, I want saved sizes and price-drop alerts so that I save time and money.",
      acceptanceCriteria: "Saved sizes pre-apply on category search when enabled.\nUsers receive an alert when a wishlisted item drops in price."
    },
    {
      id: "f6",
      name: "Delivery Reschedule Notifications",
      description: "Send automatic SMS or push alerts whenever a delivery date changes.",
      evidence: 'REV-112: "Delivery was rescheduled twice without sending any SMS or push alert."',
      impact: "Medium",
      value: "Low",
      effort: "Low",
      priority: "Medium",
      status: "Pending",
      problemStatement: "Customers are not notified when shipments get delayed or rescheduled.",
      requirements: "Trigger alert when courier updates delivery date\nDisplay updated ETA inside order history",
      userStories: "As a buyer, I want an instant alert when my delivery changes so that I can plan ahead.",
      acceptanceCriteria: "Notification is sent within 5 minutes of any delivery date update."
    },
    {
      id: "f7",
      name: "One-Click Invoice Download",
      description: "Place a direct Download Invoice button on every order card in order history.",
      evidence: 'REV-110: "Invoice downloads are buried deep in account menus."',
      impact: "Low",
      value: "Low",
      effort: "Low",
      priority: "Low",
      status: "Pending",
      problemStatement: "Finding order invoices requires navigating through multiple account screens.",
      requirements: "Add Download Invoice link directly on each completed order card",
      userStories: "As a customer, I want to download my invoice directly from my order list.",
      acceptanceCriteria: "Clicking Download Invoice downloads the order PDF in one click."
    }
  ],

  prdDraft: null
};

const PAGE_TITLES = {
  dashboard: "Dashboard",
  upload: "Upload Customer Feedback",
  sentiment: "Sentiment Analysis",
  themes: "Theme Analysis",
  features: "Feature Discovery",
  prioritization: "Feature Prioritization",
  review: "Human Review",
  prd: "PRD Generation"
};

/* -------- Simple Minimal Inline SVG Icons -------- */
const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  sentiment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  themes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1"/></svg>',
  features: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 14.9 8.6 22 9.3 16.6 14 18.2 21 12 17.3 5.8 21 7.4 14 2 9.3 9.1 8.6 12 2"/></svg>',
  prioritization: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="20" x2="4" y2="12"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="20" y1="20" x2="20" y2="8"/></svg>',
  review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  prd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
};

const AUTH_STORAGE_KEY = "pm_copilot_demo_session";
const ACCOUNTS_STORAGE_KEY = "pm_copilot_demo_accounts";

/* -------- Small Helper Functions -------- */
function esc(text) {
  return String(text == null ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSentimentBadge(sentiment) {
  if (sentiment === "Positive") return '<span class="badge badge-sage">Positive</span>';
  if (sentiment === "Negative") return '<span class="badge badge-solid">Negative</span>';
  return '<span class="badge badge-outline">Neutral</span>';
}

function getPriorityBadge(priority) {
  if (priority === "High") return '<span class="badge badge-solid">High</span>';
  if (priority === "Medium") return '<span class="badge badge-sage">Medium</span>';
  return '<span class="badge badge-outline">Low</span>';
}

function getStatusBadge(status) {
  if (status === "Approved") return '<span class="badge badge-solid">Approved</span>';
  if (status === "Rejected") return '<span class="badge badge-outline">Rejected</span>';
  return '<span class="badge badge-sage">' + esc(status) + "</span>";
}

function countSentiments() {
  let positive = 0, negative = 0, neutral = 0;
  state.reviews.forEach(function (r) {
    if (r.sentiment === "Positive") positive++;
    else if (r.sentiment === "Negative") negative++;
    else neutral++;
  });
  return { total: state.reviews.length, positive, negative, neutral };
}

function downloadTextFile(filename, content, type) {
  const blob = new Blob([content], { type: type || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 500);
}

function openModal(title, bodyHtml, footerHtml, onMount) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = bodyHtml;
  document.getElementById("modal-footer").innerHTML = footerHtml || '<button class="btn btn-secondary" id="m-close-default" type="button">Close</button>';
  document.getElementById("modal").classList.remove("hidden");
  const defaultClose = document.getElementById("m-close-default");
  if (defaultClose) defaultClose.addEventListener("click", closeModal);
  if (typeof onMount === "function") onMount();
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function parseCsvRows(csvText) {
  const lines = csvText.replace(/\r/g, "").split("\n").filter(function (l) { return l.trim(); });
  if (lines.length < 2) return [];
  const parseLine = function (line) {
    const out = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQ = !inQ;
      else if (ch === "," && !inQ) { out.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseLine(lines[0]);
  return lines.slice(1).map(function (line) {
    const vals = parseLine(line);
    const obj = {};
    headers.forEach(function (h, idx) { obj[h] = vals[idx] || ""; });
    return obj;
  });
}

/* -------- Page 1: Dashboard -------- */
function renderDashboard(el) {
  const c = countSentiments();
  const problems = state.themes.filter(function (t) { return t.type === "Problem"; }).length;
  const pct = function (n) { return c.total ? Math.round((n / c.total) * 100) : 0; };

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Welcome to AI Product Manager Copilot</h1><p>Quick overview of customer feedback, identified problems, and discovered features.</p></div>' +
      '<div class="btn-group">' +
        '<button class="btn btn-secondary" data-go="upload" type="button">Upload Feedback</button>' +
        '<button class="btn" data-go="prd" type="button">Generate PRD</button>' +
      '</div>' +
    '</div>' +

    '<div class="stats-grid">' +
      '<div class="stat-card highlight"><div class="stat-top"><div class="stat-label">Total Reviews</div><span class="stat-icon">' + ICONS.sentiment + '</span></div><div class="stat-value">' + c.total + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Identified Customer Problems</div><span class="stat-icon">' + ICONS.themes + '</span></div><div class="stat-value">' + problems + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Discovered Features</div><span class="stat-icon">' + ICONS.features + '</span></div><div class="stat-value">' + state.features.length + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Positive Feedback</div><span class="stat-icon">' + ICONS.review + '</span></div><div class="stat-value">' + c.positive + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Negative Feedback</div><span class="stat-icon">' + ICONS.prioritization + '</span></div><div class="stat-value">' + c.negative + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Neutral Feedback</div><span class="stat-icon">' + ICONS.prd + '</span></div><div class="stat-value">' + c.neutral + '</div></div>' +
    '</div>' +

    '<div class="two-col">' +
      '<section class="card">' +
        '<h2 class="card-title">Sentiment Breakdown</h2>' +
        '<p class="card-subtitle">Share of positive, negative, and neutral customer reviews</p>' +
        '<div class="bar-row"><div class="bar-label"><span>Positive</span><span>' + c.positive + ' (' + pct(c.positive) + '%)</span></div><div class="bar-track"><div class="bar-fill sage" style="width:' + pct(c.positive) + '%"></div></div></div>' +
        '<div class="bar-row"><div class="bar-label"><span>Negative</span><span>' + c.negative + ' (' + pct(c.negative) + '%)</span></div><div class="bar-track"><div class="bar-fill" style="width:' + pct(c.negative) + '%"></div></div></div>' +
        '<div class="bar-row"><div class="bar-label"><span>Neutral</span><span>' + c.neutral + ' (' + pct(c.neutral) + '%)</span></div><div class="bar-track"><div class="bar-fill sage" style="width:' + pct(c.neutral) + '%"></div></div></div>' +
      '</section>' +

      '<section class="card">' +
        '<h2 class="card-title">Top Customer Problems</h2>' +
        '<p class="card-subtitle">Most frequently mentioned issues</p>' +
        state.themes.filter(function (t) { return t.type === "Problem"; }).slice(0, 4).map(function (t) {
          return '<div class="simple-list-item"><span><strong>' + esc(t.name) + '</strong></span><span class="badge badge-sage">' + t.mentions + ' mentions</span></div>';
        }).join("") +
      '</section>' +
    '</div>';
}

const RECENT_UPLOADS_KEY = "pm_copilot_recent_uploads";

function loadRecentUploads() {
  try {
    const raw = localStorage.getItem(RECENT_UPLOADS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveRecentUploads(list) {
  try {
    // Store metadata ONLY (never raw file contents)
    const metaOnly = list.map(function (item) {
      return {
        id: item.id,
        name: item.name,
        type: item.type,
        size: item.size,
        date: item.date,
        status: item.status
      };
    });
    localStorage.setItem(RECENT_UPLOADS_KEY, JSON.stringify(metaOnly));
  } catch (e) {
    console.warn("Could not save recent upload metadata:", e);
  }
}

/* -------- Page 2: Upload Customer Feedback -------- */
function renderUpload(el) {
  const recentUploads = loadRecentUploads();
  const feedbackMsg = state.uploadFeedback
    ? '<div class="upload-msg ' + esc(state.uploadFeedback.type) + '" role="' + (state.uploadFeedback.type === "error" ? "alert" : "status") + '">' +
        '<span>' + esc(state.uploadFeedback.text) + '</span>' +
        '<button class="btn-icon" id="dismiss-upload-msg" type="button" aria-label="Dismiss">&times;</button>' +
      '</div>'
    : "";

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Upload Customer Feedback</h1><p>Select customer feedback files from your computer for local review and processing.</p></div>' +
      '<button class="btn btn-sage" id="btn-sample-csv" type="button">Download Sample CSV</button>' +
    '</div>' +

    '<div class="upload-status-note">' +
      '<strong>Local selection mode:</strong> Backend upload is not connected yet. Selected files are read locally in your browser (waiting for backend processing) and are not permanently stored on a server.' +
    '</div>' +

    feedbackMsg +

    '<div class="two-col">' +
      '<section class="card">' +
        '<h2 class="card-title">Select Feedback Files</h2>' +
        '<p class="card-subtitle">Choose one or multiple files from Desktop, Downloads, Documents, or any folder.</p>' +
        '<div class="dropzone" id="dropzone" tabindex="0" role="button" aria-label="Drag and drop files or browse from computer">' +
          '<input type="file" id="file-input" accept=".csv,.xlsx,.pdf,.txt,.docx" multiple hidden />' +
          '<span class="dropzone-icon">' + ICONS.upload + '</span>' +
          '<h3>Drag and drop files here</h3>' +
          '<p>or open your computer file picker to select multiple files</p>' +
          '<button class="btn" id="btn-browse" type="button">Browse Files</button>' +
          '<div class="upload-formats">' +
            '<span class="badge badge-sage">CSV</span>' +
            '<span class="badge badge-outline">XLSX</span>' +
            '<span class="badge badge-outline">PDF</span>' +
            '<span class="badge badge-outline">TXT</span>' +
            '<span class="badge badge-outline">DOCX</span>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card">' +
        '<h2 class="card-title">What files can be uploaded?</h2>' +
        '<p class="card-subtitle">Supported customer feedback formats:</p>' +
        '<ul class="info-list">' +
          '<li>Customer product reviews (e-commerce or retail)</li>' +
          '<li>Mobile app store reviews (iOS / Android)</li>' +
          '<li>Customer complaints and support transcripts</li>' +
          '<li>Survey responses (CSV or Excel exports)</li>' +
          '<li>Feedback reports and meeting notes (PDF, DOCX, TXT)</li>' +
        '</ul>' +
        '<div class="code-box">review_id, product_name, review_text, rating, date</div>' +
        '<p class="muted" style="margin-top:8px;">CSV files are parsed locally so you can preview rows and explore them in Sentiment Analysis.</p>' +
      '</section>' +
    '</div>' +

    '<!-- Currently Selected / Uploaded Files (this session) -->' +
    '<section class="card">' +
      '<div class="card-head-row">' +
        '<div>' +
          '<h2 class="card-title">Uploaded Files</h2>' +
          '<p class="card-subtitle">' + state.uploadedFiles.length + ' file(s) selected in this session</p>' +
        '</div>' +
        '<div class="btn-group">' +
          '<button class="btn btn-secondary btn-sm" id="btn-upload-more" type="button">Upload More Files</button>' +
          (state.uploadedFiles.length ? '<button class="btn btn-secondary btn-sm" id="btn-clear-all" type="button">Clear All</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>File Name</th><th>Type</th><th>Size</th><th>Status</th><th>Action</th></tr></thead>' +
        '<tbody>' +
          (state.uploadedFiles.length
            ? state.uploadedFiles.map(function (f) {
                const showBar = typeof f.progress === "number" && f.progress < 100;
                const badgeCls = (f.status.toLowerCase().indexOf("error") !== -1 || f.status.toLowerCase().indexOf("waiting") !== -1) ? "badge-outline" : "badge-sage";
                return '<tr>' +
                  '<td class="file-name-cell" title="' + esc(f.name) + '"><strong>' + esc(f.name) + '</strong></td>' +
                  '<td><span class="badge badge-outline">' + esc(f.type) + '</span></td>' +
                  '<td style="white-space:nowrap;">' + esc(f.size) + '</td>' +
                  '<td>' +
                    '<span class="badge ' + badgeCls + '">' + esc(f.status) + '</span>' +
                    (showBar ? '<div class="mini-progress"><div class="mini-progress-fill" style="width:' + f.progress + '%"></div></div>' : '') +
                  '</td>' +
                  '<td><div class="btn-group">' +
                    (f.canPreview ? '<button class="btn btn-secondary btn-sm" data-preview="' + esc(f.id) + '" type="button">Preview</button>' : '') +
                    '<button class="btn btn-secondary btn-sm" data-remove="' + esc(f.id) + '" type="button">Remove</button>' +
                  '</div></td>' +
                '</tr>';
              }).join("")
            : '<tr><td colspan="5" class="empty-cell">No files selected yet. Click "Browse Files" or drag and drop files above.</td></tr>') +
        '</tbody>' +
      '</table></div>' +
    '</section>' +

    '<!-- Recent Uploads (Metadata saved in browser storage) -->' +
    '<section class="card">' +
      '<div class="card-head-row">' +
        '<div>' +
          '<h2 class="card-title">Recent Uploads</h2>' +
          '<p class="card-subtitle">Saved file metadata persists across navigation and refreshes.</p>' +
        '</div>' +
        (recentUploads.length ? '<button class="btn btn-secondary btn-sm" id="btn-clear-recent" type="button">Clear History</button>' : '') +
      '</div>' +
      '<p class="muted" style="margin-bottom:12px;">Note: Only file details (name, type, size, date) are stored in browser storage. Original file contents are not permanently saved and may need to be selected again after refreshing.</p>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>File Name</th><th>Type</th><th>Size</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>' +
        '<tbody>' +
          (recentUploads.length
            ? recentUploads.map(function (f) {
                return '<tr>' +
                  '<td class="file-name-cell" title="' + esc(f.name) + '"><strong>' + esc(f.name) + '</strong></td>' +
                  '<td><span class="badge badge-outline">' + esc(f.type) + '</span></td>' +
                  '<td style="white-space:nowrap;">' + esc(f.size) + '</td>' +
                  '<td style="white-space:nowrap;">' + esc(f.date || "—") + '</td>' +
                  '<td><span class="badge badge-outline">' + esc(f.status || "Waiting for processing") + '</span></td>' +
                  '<td><button class="btn btn-secondary btn-sm" data-remove-recent="' + esc(f.id) + '" type="button">Remove</button></td>' +
                '</tr>';
              }).join("")
            : '<tr><td colspan="6" class="empty-cell">No recent uploads recorded yet.</td></tr>') +
        '</tbody>' +
      '</table></div>' +
    '</section>';

  const dismissMsg = document.getElementById("dismiss-upload-msg");
  if (dismissMsg) {
    dismissMsg.addEventListener("click", function () {
      state.uploadFeedback = null;
      renderUpload(el);
    });
  }

  document.getElementById("btn-sample-csv").addEventListener("click", function () {
    downloadTextFile("sample_customer_feedback.csv", SAMPLE_CSV, "text/csv;charset=utf-8");
  });

  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");

  function openPicker(e) {
    if (e) e.stopPropagation();
    fileInput.click();
  }

  document.getElementById("btn-browse").addEventListener("click", openPicker);
  document.getElementById("btn-upload-more").addEventListener("click", openPicker);
  dropzone.addEventListener("click", openPicker);
  dropzone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPicker(); }
  });
  dropzone.addEventListener("dragover", function (e) { e.preventDefault(); dropzone.classList.add("dragover"); });
  dropzone.addEventListener("dragleave", function () { dropzone.classList.remove("dragover"); });
  dropzone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    addFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener("change", function () {
    addFiles(fileInput.files);
    fileInput.value = "";
  });

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function addFiles(files) {
    const allowed = ["csv", "xlsx", "pdf", "txt", "docx"];
    const accepted = [];
    const rejected = [];
    const today = new Date().toISOString().slice(0, 10);
    const recent = loadRecentUploads();

    Array.from(files || []).forEach(function (file) {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (allowed.indexOf(ext) === -1) {
        rejected.push(file.name);
        return;
      }

      const sizeText = formatSize(file.size);
      const id = "file-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      const isTextPreviewable = ext === "csv" || ext === "txt";
      const record = {
        id: id,
        name: file.name,
        type: ext.toUpperCase(),
        size: sizeText,
        date: today,
        progress: isTextPreviewable ? 15 : 100,
        canPreview: isTextPreviewable,
        status: isTextPreviewable ? "Reading locally..." : "Selected locally – waiting for processing",
        preview: isTextPreviewable
          ? ""
          : "File selected locally: " + file.name + " (" + sizeText + ").\nConnect a backend service to parse binary " + ext.toUpperCase() + " files."
      };

      state.uploadedFiles.unshift(record);
      recent.unshift({
        id: id,
        name: file.name,
        type: record.type,
        size: sizeText,
        date: today,
        status: "Waiting for processing"
      });
      accepted.push(file.name);

      if (isTextPreviewable) {
        const reader = new FileReader();
        reader.onprogress = function (ev) {
          if (ev.lengthComputable) {
            record.progress = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
            if (state.currentPage === "upload") renderUpload(document.getElementById("page-content"));
          }
        };
        reader.onerror = function () {
          record.progress = 100;
          record.status = "Read error";
          state.uploadFeedback = { type: "error", text: "Could not read " + file.name + " locally. Please try selecting it again." };
          if (state.currentPage === "upload") renderUpload(document.getElementById("page-content"));
        };
        reader.onload = function (ev) {
          record.preview = String(ev.target.result || "").slice(0, 8000);
          record.progress = 100;
          record.status = "Selected locally – ready for preview";

          if (ext === "csv") {
            const rows = parseCsvRows(record.preview);
            rows.forEach(function (row, idx) {
              const rid = row.review_id || ("CSV-" + Date.now() + "-" + idx);
              if (row.review_text && !state.reviews.some(function (r) { return r.id === rid; })) {
                const rating = Number(row.rating) || 3;
                state.reviews.unshift({
                  id: rid,
                  product: row.product_name || "Uploaded Product",
                  text: row.review_text,
                  rating: rating,
                  sentiment: rating >= 4 ? "Positive" : rating <= 2 ? "Negative" : "Neutral",
                  date: row.date || today
                });
              }
            });
          }
          if (state.currentPage === "upload") renderUpload(document.getElementById("page-content"));
        };
        reader.readAsText(file);
      }
    });

    if (accepted.length) {
      saveRecentUploads(recent.slice(0, 20));
    }

    if (rejected.length && accepted.length) {
      state.uploadFeedback = {
        type: "error",
        text: accepted.length + " file(s) selected locally. Skipped unsupported file(s): " + rejected.join(", ") + " (allowed: CSV, XLSX, PDF, TXT, DOCX)."
      };
    } else if (rejected.length) {
      state.uploadFeedback = {
        type: "error",
        text: "Unsupported file type: " + rejected.join(", ") + ". Please choose CSV, XLSX, PDF, TXT, or DOCX files."
      };
    } else if (accepted.length) {
      state.uploadFeedback = {
        type: "success",
        text: accepted.length + " file(s) selected locally and waiting for backend processing."
      };
    }

    renderUpload(el);
  }

  const clearAllBtn = document.getElementById("btn-clear-all");
  if (clearAllBtn) {
    clearAllBtn.addEventListener("click", function () {
      state.uploadedFiles = [];
      state.uploadFeedback = { type: "success", text: "Cleared all selected files from this session." };
      renderUpload(el);
    });
  }

  const clearRecentBtn = document.getElementById("btn-clear-recent");
  if (clearRecentBtn) {
    clearRecentBtn.addEventListener("click", function () {
      localStorage.removeItem(RECENT_UPLOADS_KEY);
      state.uploadFeedback = { type: "success", text: "Recent upload history cleared." };
      renderUpload(el);
    });
  }

  el.querySelectorAll("[data-preview]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const f = state.uploadedFiles.find(function (x) { return x.id === btn.getAttribute("data-preview"); });
      if (f) openModal(f.name, '<pre class="preview-pre">' + esc(f.preview || "No preview text available.") + "</pre>");
    });
  });

  el.querySelectorAll("[data-remove]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.getAttribute("data-remove");
      state.uploadedFiles = state.uploadedFiles.filter(function (x) { return x.id !== id; });
      renderUpload(el);
    });
  });

  el.querySelectorAll("[data-remove-recent]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.getAttribute("data-remove-recent");
      const next = loadRecentUploads().filter(function (x) { return x.id !== id; });
      saveRecentUploads(next);
      renderUpload(el);
    });
  });
}

/* -------- Page 3: Sentiment Analysis -------- */
function renderSentiment(el) {
  const c = countSentiments();
  const q = state.sentimentSearch.trim().toLowerCase();
  const filtered = state.reviews.filter(function (r) {
    const matchFilter = state.sentimentFilter === "All" || r.sentiment === state.sentimentFilter;
    const matchQuery = !q || r.text.toLowerCase().includes(q) || r.product.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Sentiment Analysis</h1><p>Review positive, negative, and neutral customer feedback details.</p></div>' +
    '</div>' +

    '<div class="stats-grid">' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Positive Reviews</div><span class="stat-icon">' + ICONS.review + '</span></div><div class="stat-value">' + c.positive + '</div></div>' +
      '<div class="stat-card highlight"><div class="stat-top"><div class="stat-label">Negative Reviews</div><span class="stat-icon">' + ICONS.sentiment + '</span></div><div class="stat-value">' + c.negative + '</div></div>' +
      '<div class="stat-card"><div class="stat-top"><div class="stat-label">Neutral Reviews</div><span class="stat-icon">' + ICONS.themes + '</span></div><div class="stat-value">' + c.neutral + '</div></div>' +
    '</div>' +

    '<section class="card">' +
      '<div class="toolbar">' +
        '<div class="filter-group">' +
          ["All", "Positive", "Negative", "Neutral"].map(function (lv) {
            return '<button class="filter-btn' + (state.sentimentFilter === lv ? " active" : "") + '" data-sf="' + lv + '" type="button">' + lv + "</button>";
          }).join("") +
        '</div>' +
        '<input class="input search-input" id="sentiment-search" type="text" placeholder="Search reviews..." value="' + esc(state.sentimentSearch) + '" />' +
      '</div>' +

      '<div class="table-wrap"><table>' +
        '<thead><tr><th>ID</th><th>Product</th><th>Review Details</th><th>Rating</th><th>Sentiment</th><th>Date</th></tr></thead>' +
        '<tbody>' +
          (filtered.length
            ? filtered.map(function (r) {
                return '<tr>' +
                  '<td><strong>' + esc(r.id) + '</strong></td>' +
                  '<td>' + esc(r.product) + '</td>' +
                  '<td style="max-width:420px;">' + esc(r.text) + '</td>' +
                  '<td>' + r.rating + ' / 5</td>' +
                  '<td>' + getSentimentBadge(r.sentiment) + '</td>' +
                  '<td style="white-space:nowrap;">' + esc(r.date) + '</td>' +
                '</tr>';
              }).join("")
            : '<tr><td colspan="6" class="muted">No reviews match your filter.</td></tr>') +
        '</tbody>' +
      '</table></div>' +
    '</section>';

  el.querySelectorAll("[data-sf]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.sentimentFilter = btn.getAttribute("data-sf");
      renderSentiment(el);
    });
  });
  const search = document.getElementById("sentiment-search");
  search.addEventListener("input", function () {
    state.sentimentSearch = search.value;
    const pos = search.selectionStart;
    renderSentiment(el);
    const next = document.getElementById("sentiment-search");
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  });
}

/* -------- Page 4: Theme Analysis -------- */
function renderThemes(el) {
  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Theme Analysis</h1><p>Common customer problems and recurring feedback themes with mention counts.</p></div>' +
    '</div>' +

    '<div class="card-grid">' +
      state.themes.map(function (t) {
        return '<section class="card" style="margin-bottom:0;">' +
          '<div class="simple-list-item" style="border-bottom:none;padding:0;margin-bottom:8px;">' +
            '<span class="badge ' + (t.type === "Problem" ? "badge-solid" : "badge-sage") + '">' + esc(t.type) + '</span>' +
            '<span class="badge badge-outline">' + t.mentions + ' mentions</span>' +
          '</div>' +
          '<h3 class="card-title">' + esc(t.name) + '</h3>' +
          '<p class="muted" style="margin:6px 0 14px;">' + esc(t.description) + '</p>' +
          '<button class="btn btn-secondary btn-sm" data-theme-reviews="' + esc(t.id) + '" type="button">View Related Reviews</button>' +
        '</section>';
      }).join("") +
    '</div>';

  el.querySelectorAll("[data-theme-reviews]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const theme = state.themes.find(function (t) { return t.id === btn.getAttribute("data-theme-reviews"); });
      if (!theme) return;
      const related = state.reviews.filter(function (r) { return theme.reviewIds.includes(r.id); });
      const html = '<p style="margin-bottom:12px;">' + esc(theme.description) + "</p>" +
        related.map(function (r) {
          return '<div class="quote-box">' + esc(r.text) + '<div class="quote-meta">' + esc(r.id) + " · " + esc(r.sentiment) + " · " + r.rating + "/5</div></div>";
        }).join("");
      openModal(theme.name + " (" + theme.mentions + " mentions)", html);
    });
  });
}

/* -------- Page 5: Feature Discovery -------- */
function renderFeatures(el) {
  const q = state.featureSearch.trim().toLowerCase();
  const filtered = state.features.filter(function (f) {
    return !q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
  });

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Feature Discovery</h1><p>Customer-requested features with descriptions and supporting feedback.</p></div>' +
      '<input class="input search-input" id="feature-search" type="text" placeholder="Search features..." value="' + esc(state.featureSearch) + '" />' +
    '</div>' +

    '<div class="card-grid">' +
      (filtered.length
        ? filtered.map(function (f) {
            return '<section class="card" style="margin-bottom:0;">' +
              '<div class="simple-list-item" style="border-bottom:none;padding:0;margin-bottom:8px;">' +
                getPriorityBadge(f.priority) +
                '<span class="muted">' + esc(f.status) + '</span>' +
              '</div>' +
              '<h3 class="card-title">' + esc(f.name) + '</h3>' +
              '<p style="margin-top:6px;font-size:14px;">' + esc(f.description) + '</p>' +
              '<div class="quote-box"><strong>Supporting feedback:</strong><br/>' + esc(f.evidence) + '</div>' +
            '</section>';
          }).join("")
        : '<div class="card"><p class="muted">No features match your search.</p></div>') +
    '</div>';

  const search = document.getElementById("feature-search");
  search.addEventListener("input", function () {
    state.featureSearch = search.value;
    const pos = search.selectionStart;
    renderFeatures(el);
    const next = document.getElementById("feature-search");
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  });
}

/* -------- Page 6: Feature Prioritization -------- */
function renderPrioritization(el) {
  const filtered = state.features.filter(function (f) {
    return state.priorityFilter === "All" || f.priority === state.priorityFilter;
  });

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Feature Prioritization</h1><p>Compare features by customer impact, business value, and implementation effort.</p></div>' +
      '<div class="filter-group">' +
        ["All", "High", "Medium", "Low"].map(function (lv) {
          return '<button class="filter-btn' + (state.priorityFilter === lv ? " active" : "") + '" data-pf="' + lv + '" type="button">' + lv + "</button>";
        }).join("") +
      '</div>' +
    '</div>' +

    '<section class="card">' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Feature</th><th>Customer Impact</th><th>Business Value</th><th>Implementation Effort</th><th>Priority</th></tr></thead>' +
        '<tbody>' +
          (filtered.length
            ? filtered.map(function (f) {
                return '<tr>' +
                  '<td><strong>' + esc(f.name) + '</strong><div class="muted" style="margin-top:2px;">' + esc(f.description) + '</div></td>' +
                  '<td>' + esc(f.impact) + '</td>' +
                  '<td>' + esc(f.value) + '</td>' +
                  '<td>' + esc(f.effort) + '</td>' +
                  '<td>' + getPriorityBadge(f.priority) + '</td>' +
                '</tr>';
              }).join("")
            : '<tr><td colspan="5" class="muted">No features with this priority level.</td></tr>') +
        '</tbody>' +
      '</table></div>' +
    '</section>';

  el.querySelectorAll("[data-pf]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.priorityFilter = btn.getAttribute("data-pf");
      renderPrioritization(el);
    });
  });
}

/* -------- Page 7: Human Review -------- */
function renderReview(el) {
  const banner = state.reviewMessage
    ? '<div class="notice-box"><span>' + esc(state.reviewMessage) + '</span><button class="btn-icon" id="dismiss-msg" type="button">&times;</button></div>'
    : "";

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>Human Review</h1><p>Approve or reject identified features, edit details, and adjust priority levels.</p></div>' +
    '</div>' +
    banner +

    state.features.map(function (f) {
      return '<section class="card">' +
        '<div class="simple-list-item" style="border-bottom:none;padding:0;margin-bottom:8px;">' +
          '<div class="btn-group">' + getStatusBadge(f.status) + getPriorityBadge(f.priority) + '</div>' +
          '<div class="btn-group">' +
            '<label class="muted" for="prio-' + esc(f.id) + '">Priority:</label>' +
            '<select class="select" style="width:auto;padding:5px 10px;" id="prio-' + esc(f.id) + '" data-change-prio="' + esc(f.id) + '">' +
              ["High", "Medium", "Low"].map(function (p) {
                return '<option' + (f.priority === p ? " selected" : "") + ">" + p + "</option>";
              }).join("") +
            '</select>' +
          '</div>' +
        '</div>' +
        '<h3 class="card-title">' + esc(f.name) + '</h3>' +
        '<p style="margin:6px 0 12px;font-size:14px;">' + esc(f.description) + '</p>' +
        '<div class="btn-group">' +
          '<button class="btn btn-sm" data-approve="' + esc(f.id) + '" type="button">Approve</button>' +
          '<button class="btn btn-secondary btn-sm" data-reject="' + esc(f.id) + '" type="button">Reject</button>' +
          '<button class="btn btn-sage btn-sm" data-edit="' + esc(f.id) + '" type="button">Edit Details</button>' +
        '</div>' +
      '</section>';
    }).join("");

  const dismiss = document.getElementById("dismiss-msg");
  if (dismiss) dismiss.addEventListener("click", function () { state.reviewMessage = ""; renderReview(el); });

  el.querySelectorAll("[data-approve]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const f = state.features.find(function (x) { return x.id === btn.getAttribute("data-approve"); });
      if (!f) return;
      f.status = "Approved";
      state.reviewMessage = 'Approved "' + f.name + '".';
      renderReview(el);
    });
  });

  el.querySelectorAll("[data-reject]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const f = state.features.find(function (x) { return x.id === btn.getAttribute("data-reject"); });
      if (!f) return;
      f.status = "Rejected";
      state.reviewMessage = 'Rejected "' + f.name + '".';
      renderReview(el);
    });
  });

  el.querySelectorAll("[data-change-prio]").forEach(function (sel) {
    sel.addEventListener("change", function () {
      const f = state.features.find(function (x) { return x.id === sel.getAttribute("data-change-prio"); });
      if (!f) return;
      f.priority = sel.value;
      state.reviewMessage = 'Updated priority of "' + f.name + '" to ' + sel.value + ".";
      renderReview(el);
    });
  });

  el.querySelectorAll("[data-edit]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const f = state.features.find(function (x) { return x.id === btn.getAttribute("data-edit"); });
      if (!f) return;
      openModal(
        "Edit Feature Details",
        '<div class="form-group"><label class="form-label" for="edit-name">Feature Name</label><input id="edit-name" class="input" value="' + esc(f.name) + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="edit-desc">Description</label><textarea id="edit-desc" class="textarea">' + esc(f.description) + "</textarea></div>" +
        '<div class="form-group"><label class="form-label" for="edit-prio">Priority</label><select id="edit-prio" class="select">' +
          ["High", "Medium", "Low"].map(function (p) { return '<option' + (f.priority === p ? " selected" : "") + ">" + p + "</option>"; }).join("") +
        "</select></div>",
        '<button class="btn btn-secondary" id="edit-cancel" type="button">Cancel</button>' +
        '<button class="btn" id="edit-save" type="button">Save Changes</button>',
        function () {
          document.getElementById("edit-cancel").addEventListener("click", closeModal);
          document.getElementById("edit-save").addEventListener("click", function () {
            const name = document.getElementById("edit-name").value.trim();
            if (!name) return;
            f.name = name;
            f.description = document.getElementById("edit-desc").value.trim();
            f.priority = document.getElementById("edit-prio").value;
            f.status = "Modified";
            state.reviewMessage = 'Saved edits for "' + f.name + '".';
            closeModal();
            renderReview(el);
          });
        }
      );
    });
  });
}

/* -------- Page 8: PRD Generation -------- */
function renderPrd(el) {
  const selected = state.features.find(function (f) { return f.id === state.selectedPrdFeatureId; }) || state.features[0];
  const draft = state.prdDraft || {
    title: selected ? selected.name : "",
    priority: selected ? selected.priority : "High",
    problemStatement: selected ? selected.problemStatement : "",
    requirements: selected ? selected.requirements : "",
    userStories: selected ? selected.userStories : "",
    acceptanceCriteria: selected ? selected.acceptanceCriteria : ""
  };

  function buildList(text) {
    const items = String(text || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    if (!items.length) return '<p class="muted">Not provided yet.</p>';
    return "<ul>" + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }

  function buildPreviewHtml(d) {
    return '<h2>' + esc(d.title || "Untitled PRD") + '</h2>' +
      '<div style="margin-top:8px;">' + getPriorityBadge(d.priority || "High") + '</div>' +
      '<div class="prd-section"><h4>Problem Statement</h4><p>' + esc(d.problemStatement || "Enter a problem statement.") + '</p></div>' +
      '<div class="prd-section"><h4>Requirements</h4>' + buildList(d.requirements) + '</div>' +
      '<div class="prd-section"><h4>User Stories</h4>' + buildList(d.userStories) + '</div>' +
      '<div class="prd-section"><h4>Acceptance Criteria</h4>' + buildList(d.acceptanceCriteria) + '</div>';
  }

  el.innerHTML =
    '<div class="page-header">' +
      '<div><h1>PRD Generation</h1><p>Generate a simple Product Requirements Document preview and download it.</p></div>' +
      '<select class="select" style="width:auto;min-width:240px;" id="prd-feature-select">' +
        state.features.map(function (f) {
          return '<option value="' + esc(f.id) + '"' + (f.id === state.selectedPrdFeatureId ? " selected" : "") + '>' + esc(f.name) + "</option>";
        }).join("") +
      '</select>' +
    '</div>' +

    '<div class="two-col">' +
      '<section class="card">' +
        '<h2 class="card-title">PRD Details</h2>' +
        '<p class="card-subtitle">Edit any field below (enter one bullet item per line).</p>' +
        '<div class="form-group"><label class="form-label" for="prd-title">Feature / Product Name</label><input id="prd-title" class="input" value="' + esc(draft.title) + '" /></div>' +
        '<div class="form-group"><label class="form-label" for="prd-priority">Priority</label><select id="prd-priority" class="select">' +
          ["High", "Medium", "Low"].map(function (p) { return '<option' + (draft.priority === p ? " selected" : "") + ">" + p + "</option>"; }).join("") +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="prd-problem">Problem Statement</label><textarea id="prd-problem" class="textarea">' + esc(draft.problemStatement) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label" for="prd-req">Requirements</label><textarea id="prd-req" class="textarea">' + esc(draft.requirements) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label" for="prd-stories">User Stories</label><textarea id="prd-stories" class="textarea">' + esc(draft.userStories) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label" for="prd-ac">Acceptance Criteria</label><textarea id="prd-ac" class="textarea">' + esc(draft.acceptanceCriteria) + '</textarea></div>' +
        '<button class="btn" id="btn-generate-prd" type="button">Generate PRD Preview</button>' +
      '</section>' +

      '<section class="card">' +
        '<div class="simple-list-item" style="border-bottom:none;padding:0;margin-bottom:12px;">' +
          '<h2 class="card-title" style="margin:0;">PRD Preview</h2>' +
          '<button class="btn btn-sage btn-sm" id="btn-download-prd" type="button">Download PRD</button>' +
        '</div>' +
        '<div class="prd-preview" id="prd-preview">' + buildPreviewHtml(draft) + '</div>' +
      '</section>' +
    '</div>';

  function readDraft() {
    return {
      title: document.getElementById("prd-title").value.trim(),
      priority: document.getElementById("prd-priority").value,
      problemStatement: document.getElementById("prd-problem").value.trim(),
      requirements: document.getElementById("prd-req").value.trim(),
      userStories: document.getElementById("prd-stories").value.trim(),
      acceptanceCriteria: document.getElementById("prd-ac").value.trim()
    };
  }

  document.getElementById("prd-feature-select").addEventListener("change", function (e) {
    state.selectedPrdFeatureId = e.target.value;
    state.prdDraft = null;
    renderPrd(el);
  });

  document.getElementById("btn-generate-prd").addEventListener("click", function () {
    state.prdDraft = readDraft();
    document.getElementById("prd-preview").innerHTML = buildPreviewHtml(state.prdDraft);
  });

  document.getElementById("btn-download-prd").addEventListener("click", function () {
    const d = readDraft();
    const toBullets = function (txt) {
      return String(txt || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { return "- " + l; }).join("\n");
    };
    const md = [
      "# " + (d.title || "Product Requirements Document"),
      "",
      "Priority: " + d.priority,
      "",
      "## Problem Statement",
      d.problemStatement,
      "",
      "## Requirements",
      toBullets(d.requirements),
      "",
      "## User Stories",
      toBullets(d.userStories),
      "",
      "## Acceptance Criteria",
      toBullets(d.acceptanceCriteria)
    ].join("\n");
    const slug = (d.title || "prd").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    downloadTextFile(slug + "-prd.md", md, "text/markdown;charset=utf-8");
  });
}

/* -------- Simple Navigation & Startup -------- */
const PAGES = {
  dashboard: renderDashboard,
  upload: renderUpload,
  sentiment: renderSentiment,
  themes: renderThemes,
  features: renderFeatures,
  prioritization: renderPrioritization,
  review: renderReview,
  prd: renderPrd
};

function navigateTo(page, skipHashUpdate) {
  // Route guard: never open app pages without an active signed-in session
  if (!getSavedUser()) {
    showAuthView("signin", null, "");
    return;
  }

  state.currentPage = PAGES[page] ? page : "dashboard";
  document.getElementById("topbar-title").textContent = PAGE_TITLES[state.currentPage];

  document.querySelectorAll(".nav-link").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-page") === state.currentPage);
  });

  if (!skipHashUpdate && window.location.hash !== "#" + state.currentPage) {
    window.location.hash = state.currentPage;
  }

  PAGES[state.currentPage](document.getElementById("page-content"));
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-overlay").classList.remove("open");
  window.scrollTo(0, 0);
}

document.addEventListener("click", function (e) {
  const navBtn = e.target.closest("[data-page]");
  if (navBtn) navigateTo(navBtn.getAttribute("data-page"));

  const goBtn = e.target.closest("[data-go]");
  if (goBtn) navigateTo(goBtn.getAttribute("data-go"));
});

document.getElementById("menu-toggle").addEventListener("click", function () {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebar-overlay").classList.add("open");
});

document.getElementById("sidebar-overlay").addEventListener("click", function () {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-overlay").classList.remove("open");
});

document.getElementById("modal-backdrop").addEventListener("click", closeModal);
document.getElementById("modal-close").addEventListener("click", closeModal);
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

/* -------- Hydrate Sidebar Icons -------- */
document.querySelectorAll("[data-icon]").forEach(function (el) {
  const key = el.getAttribute("data-icon");
  if (ICONS[key]) el.innerHTML = ICONS[key];
});

/* -------- Frontend Demo Authentication (no plaintext passwords in localStorage) -------- */
// NOTE: Client-side auth is strictly for local demonstration. Production apps must authenticate on a backend server.
const LAST_EMAIL_KEY = "pm_copilot_last_email";
const HAS_ACCOUNT_KEY = "pm_copilot_has_account";
let currentUser = null;           // Login session ONLY (in-memory; completely separate from accounts)
let savePromptShown = false;      // Prevents showing Save Password popup repeatedly per session
let pendingCredential = null;     // Cleared immediately once popup closes
let isInitialLoad = true;         // Ensures every fresh app visit starts on Sign In

function generateSalt() {
  if (window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }
  return String(Date.now()) + "-" + Math.random().toString(16).slice(2);
}

function fallbackHash(input) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

async function hashPassword(password, salt, preferredAlg) {
  const input = salt + "::" + password;
  const canSha = window.crypto && window.crypto.subtle && window.TextEncoder;
  if (preferredAlg === "fallback" || !canSha) {
    return { hash: fallbackHash(input), alg: "fallback" };
  }
  const data = new TextEncoder().encode(input);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(digest)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  return { hash: hex, alg: "sha256" };
}

function hasRegisteredAccount() {
  return localStorage.getItem(HAS_ACCOUNT_KEY) === "true" || getDemoAccounts().length > 0;
}

function getDemoAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveDemoAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.warn("Could not save demo accounts:", e);
  }
}

// Clear ONLY legacy session keys; NEVER delete registered accounts.
// Migrate any old plaintext demo records to salted hashes while preserving accounts.
async function migrateLegacyAuthStorage() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);

    const accounts = getDemoAccounts();
    let changed = false;
    for (let i = 0; i < accounts.length; i++) {
      const a = accounts[i];
      if (a && typeof a.password === "string") {
        const salt = a.salt || generateSalt();
        const result = await hashPassword(a.password, salt);
        a.salt = salt;
        a.passwordHash = result.hash;
        a.hashAlg = result.alg;
        delete a.password;
        changed = true;
      }
    }
    if (changed) saveDemoAccounts(accounts);
    if (accounts.length > 0) {
      localStorage.setItem(HAS_ACCOUNT_KEY, "true");
    }
  } catch (e) {
    console.warn("Legacy auth migration skipped:", e);
  }
}

function getSavedUser() {
  return currentUser;
}

function clearAuthMessages() {
  ["signin-error", "signin-success", "signup-error"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = "";
      el.classList.add("hidden");
    }
  });
  document.querySelectorAll(".auth-form .input-error").forEach(function (inp) {
    inp.classList.remove("input-error");
  });
}

function showAuthBox(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}

function markFieldError(inputId) {
  const el = document.getElementById(inputId);
  if (el) el.classList.add("input-error");
}

function hideSavePasswordPopup() {
  document.getElementById("save-pw-popup").classList.add("hidden");
  document.getElementById("save-pw-note").classList.add("hidden");
  document.getElementById("save-pw-note").textContent = "";
  pendingCredential = null;
}

function showSavePasswordPopup(email, password, name) {
  if (savePromptShown) return;
  savePromptShown = true;
  pendingCredential = { email: email, password: password, name: name };
  document.getElementById("save-pw-note").classList.add("hidden");
  document.getElementById("save-pw-popup").classList.remove("hidden");
}

document.getElementById("save-pw-not-now").addEventListener("click", function () {
  hideSavePasswordPopup();
});

document.getElementById("save-pw-confirm").addEventListener("click", async function () {
  if (!pendingCredential) {
    hideSavePasswordPopup();
    return;
  }
  const credData = pendingCredential;
  const noteEl = document.getElementById("save-pw-note");

  // Use the browser's Credential Management API where supported (HTTPS / localhost).
  // Passwords are NEVER stored in localStorage.
  if (window.PasswordCredential && navigator.credentials && navigator.credentials.store) {
    try {
      const cred = new window.PasswordCredential({
        id: credData.email,
        password: credData.password,
        name: credData.name
      });
      await navigator.credentials.store(cred);
      hideSavePasswordPopup();
      return;
    } catch (e) {
      noteEl.textContent = "Your browser can save these details using its built-in password prompt on localhost/HTTPS.";
      noteEl.classList.remove("hidden");
      pendingCredential = null;
      setTimeout(hideSavePasswordPopup, 2600);
      return;
    }
  }

  noteEl.textContent = "Use your browser's address-bar password prompt to save login details securely.";
  noteEl.classList.remove("hidden");
  pendingCredential = null;
  setTimeout(hideSavePasswordPopup, 2600);
});

function showAppForUser(user, targetPage) {
  document.getElementById("auth-view").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  navigateTo(targetPage || "dashboard");
}

function showAuthView(mode, successMsg, prefillEmail) {
  clearAuthMessages();
  hideSavePasswordPopup();
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-view").classList.remove("hidden");

  const isSignup = mode === "signup";
  document.getElementById("signin-form").classList.toggle("hidden", isSignup);
  document.getElementById("signup-form").classList.toggle("hidden", !isSignup);

  const targetHash = isSignup ? "#signup" : "#signin";
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  }

  if (!isSignup) {
    const emailInput = document.getElementById("signin-email");
    if (prefillEmail) {
      emailInput.value = prefillEmail;
    } else if (!emailInput.value) {
      const lastEmail = localStorage.getItem(LAST_EMAIL_KEY);
      if (lastEmail) {
        emailInput.value = lastEmail;
        document.getElementById("signin-remember").checked = true;
      }
    }
    if (successMsg) showAuthBox("signin-success", successMsg);
  }
}

function bindPasswordToggle(btnId, inputId) {
  document.getElementById(btnId).addEventListener("click", function () {
    const input = document.getElementById(inputId);
    const btn = document.getElementById(btnId);
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "Show" : "Hide";
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });
}

bindPasswordToggle("signin-toggle-pw", "signin-password");
bindPasswordToggle("signup-toggle-pw", "signup-password");
bindPasswordToggle("signup-toggle-confirm-pw", "signup-confirm-password");

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Switch between Sign In and Create Account pages
document.getElementById("show-signup-btn").addEventListener("click", function () {
  showAuthView("signup");
});

document.getElementById("show-signin-btn").addEventListener("click", function () {
  showAuthView("signin");
});

// Create Account submission -> validate -> store salted hash -> redirect to Sign In
document.getElementById("signup-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  clearAuthMessages();

  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim().toLowerCase();
  const password = document.getElementById("signup-password").value;
  const confirmPassword = document.getElementById("signup-confirm-password").value;

  if (!name || !email || !password || !confirmPassword) {
    if (!name) markFieldError("signup-name");
    if (!email) markFieldError("signup-email");
    if (!password) markFieldError("signup-password");
    if (!confirmPassword) markFieldError("signup-confirm-password");
    showAuthBox("signup-error", "Please fill in all required fields.");
    return;
  }

  if (!isValidEmail(email)) {
    markFieldError("signup-email");
    showAuthBox("signup-error", "Please enter a valid email address.");
    return;
  }

  if (password.length < 6) {
    markFieldError("signup-password");
    showAuthBox("signup-error", "Password must be at least 6 characters long.");
    return;
  }

  if (password !== confirmPassword) {
    markFieldError("signup-password");
    markFieldError("signup-confirm-password");
    showAuthBox("signup-error", "Password and Confirm Password do not match.");
    return;
  }

  const accounts = getDemoAccounts();
  if (accounts.some(function (a) { return a.email.toLowerCase() === email; })) {
    markFieldError("signup-email");
    showAuthBox("signup-error", "An account with this email already exists. Please sign in instead.");
    return;
  }

  const salt = generateSalt();
  const result = await hashPassword(password, salt);
  accounts.push({
    name: name,
    email: email,
    salt: salt,
    passwordHash: result.hash,
    hashAlg: result.alg
  });
  saveDemoAccounts(accounts);
  localStorage.setItem(HAS_ACCOUNT_KEY, "true");
  localStorage.setItem(LAST_EMAIL_KEY, email);

  document.getElementById("signup-form").reset();
  document.getElementById("signin-password").value = "";

  showAuthView(
    "signin",
    "Account created successfully! Please sign in with your email and password.",
    email
  );
});

// Sign In submission -> verify salted hash -> open Dashboard -> show Save Password popup once
document.getElementById("signin-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  clearAuthMessages();

  const email = document.getElementById("signin-email").value.trim().toLowerCase();
  const password = document.getElementById("signin-password").value;
  const remember = document.getElementById("signin-remember").checked;

  if (!email || !password) {
    if (!email) markFieldError("signin-email");
    if (!password) markFieldError("signin-password");
    showAuthBox("signin-error", "Please enter both your email address and password.");
    return;
  }

  if (!isValidEmail(email)) {
    markFieldError("signin-email");
    showAuthBox("signin-error", "Please enter a valid email address.");
    return;
  }

  await migrateLegacyAuthStorage();
  const accounts = getDemoAccounts();
  const account = accounts.find(function (a) { return a.email.toLowerCase() === email; });

  if (!account) {
    markFieldError("signin-email");
    showAuthBox("signin-error", "No registered account found for this email. Please click Create Account first.");
    return;
  }

  const result = await hashPassword(password, account.salt || "", account.hashAlg);
  if (account.passwordHash !== result.hash) {
    markFieldError("signin-password");
    showAuthBox("signin-error", "Incorrect password. Please try again.");
    return;
  }

  // Remember only the email address (never the password) when Remember Me is checked
  if (remember) {
    localStorage.setItem(LAST_EMAIL_KEY, account.email);
  } else {
    localStorage.removeItem(LAST_EMAIL_KEY);
  }

  currentUser = { email: account.email, name: account.name };
  savePromptShown = false;

  showAppForUser(currentUser, "dashboard");
  showSavePasswordPopup(account.email, password, account.name);
});

// Forgot password (local demo modal)
document.getElementById("forgot-password-btn").addEventListener("click", function () {
  const emailVal = document.getElementById("signin-email").value.trim();
  openModal(
    "Reset your password",
    '<p class="muted" style="margin-bottom:12px;">Enter your registered email address to request a password reset (simulated in local demo mode).</p>' +
    '<div class="form-group" style="margin-bottom:0;"><label class="form-label" for="reset-email">Email address</label><input id="reset-email" class="input" type="email" placeholder="you@company.com" value="' + esc(emailVal) + '" /></div>' +
    '<p id="reset-feedback" class="muted" style="margin-top:10px;"></p>',
    '<button class="btn btn-secondary" id="reset-cancel" type="button">Close</button>' +
    '<button class="btn" id="reset-send" type="button">Send Reset Link</button>',
    function () {
      document.getElementById("reset-cancel").addEventListener("click", closeModal);
      document.getElementById("reset-send").addEventListener("click", function () {
        const em = document.getElementById("reset-email").value.trim().toLowerCase();
        const fb = document.getElementById("reset-feedback");
        if (!isValidEmail(em)) {
          fb.textContent = "Please enter a valid email address.";
          return;
        }
        const exists = getDemoAccounts().some(function (a) { return a.email.toLowerCase() === em; });
        fb.textContent = exists
          ? "Demo mode: a password reset link would be sent to " + em + "."
          : "No demo account is registered with that email address.";
      });
    }
  );
});

// Logout -> clear in-memory session & return to Sign In page
document.getElementById("signout-btn").addEventListener("click", function () {
  currentUser = null;
  savePromptShown = false;
  hideSavePasswordPopup();
  document.getElementById("signin-password").value = "";
  showAuthView("signin", "You have been signed out successfully.");
});

// Guard hash navigation (always shows Sign In on visit; never forces Create Account)
function handleHashRoute() {
  const hash = (window.location.hash || "").replace(/^#/, "");
  const user = getSavedUser();
  const authView = document.getElementById("auth-view");
  const appShell = document.getElementById("app-shell");

  if (!user) {
    // On initial app visit, ALWAYS display Sign In directly (even if URL had #signup or #dashboard)
    let desiredMode = hash === "signup" ? "signup" : "signin";
    if (isInitialLoad) {
      isInitialLoad = false;
      desiredMode = "signin";
      if (window.location.hash && window.location.hash !== "#signin") {
        window.location.hash = "#signin";
      }
    }

    const isAuthVisible = !authView.classList.contains("hidden");
    const isSignupVisible = !document.getElementById("signup-form").classList.contains("hidden");
    if (isAuthVisible && ((desiredMode === "signup") === isSignupVisible)) {
      const lastEmail = localStorage.getItem(LAST_EMAIL_KEY);
      const emailEl = document.getElementById("signin-email");
      if (desiredMode === "signin" && lastEmail && !emailEl.value) {
        emailEl.value = lastEmail;
        document.getElementById("signin-remember").checked = true;
      }
      return;
    }
    showAuthView(desiredMode);
    return;
  }

  isInitialLoad = false;
  const targetPage = (!hash || hash === "signin" || hash === "signup" || !PAGES[hash]) ? "dashboard" : hash;
  if (!appShell.classList.contains("hidden") && state.currentPage === targetPage) {
    return;
  }
  showAppForUser(user, targetPage);
}

window.addEventListener("hashchange", handleHashRoute);

// Startup: clear any old stored session & migrate legacy accounts, then show Sign In
migrateLegacyAuthStorage().then(function () {
  handleHashRoute();
});
