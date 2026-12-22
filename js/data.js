/* ============================================================================
   Realistic Mock Dataset — AI Product Manager Copilot
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};

(function () {
  const SAMPLE_CSV = [
    'review_id,product_name,review_text,rating,date',
    'REV-1001,ShopEase Mobile App,"Checkout timed out twice during UPI payment and deducted money before failing. Support refunded it in 3 days but very stressful.",1,2026-12-19',
    'REV-1002,ShopEase Mobile App,"OTP login takes over 2 minutes to arrive on iOS and sometimes logs me out right after I add items to the cart.",2,2026-12-18',
    'REV-1003,ShopEase Mobile App,"Love the curated eco-friendly collections and fast delivery notifications. Best shopping app I have used this year.",5,2026-12-18',
    'REV-1004,AeroBlend Kettle,"Water heats quickly and the stainless build feels premium. Wish the mobile app sent a ready alert when it finishes.",4,2026-12-17',
    'REV-1005,ShopEase Mobile App,"Search filters reset every time I go back from a product page. Makes comparing jackets very frustrating.",2,2026-12-16',
    'REV-1006,NovaStep Running Shoes,"Sizing chart was slightly off so I had to exchange for half a size larger. Exchange pickup worked smoothly.",3,2026-12-15',
    'REV-1007,ShopEase Mobile App,"App freezes for 4-5 seconds when scrolling through wishlist items or switching tabs on Android.",2,2026-12-14',
    'REV-1008,ShopEase Mobile App,"Please add a price-drop alert and saved size profiles so I stop filtering every single time.",4,2026-12-14',
    'REV-1009,LumaDesk LED Lamp,"Bright, glare-free lighting and minimal design looks great on my desk. Packaging was completely plastic-free.",5,2026-12-13',
    'REV-1010,CartFlow Checkout,"Saved credit card option disappeared after the latest update. Had to re-enter card details manually.",2,2026-12-12',
    'REV-1011,ShopEase Mobile App,"Order tracking map is accurate and delivery arrived a day early. Very happy with the overall experience.",5,2026-12-11',
    'REV-1012,TrailPack 28L,"Zippers feel sturdy and laptop sleeve is nicely padded. Could use one hidden passport pocket on the back panel.",4,2026-12-10',
    'REV-1013,ShopEase Mobile App,"Coupons fail to apply silently with no clear message explaining why the minimum cart value was not met.",2,2026-12-09',
    'REV-1014,ShopEase Mobile App,"Delivery got rescheduled twice without any SMS or push alert. Had to check the app manually each evening.",1,2026-12-08',
    'REV-1015,PureAir Mini Purifier,"Quiet on night mode and noticeably improved bedroom air quality. Replacement filters are reasonably priced.",5,2026-12-07'
  ].join('\n');

  const INITIAL_DATA = {
    activeProjectId: 'proj-shopease',
    projects: [
      { id: 'proj-shopease', name: 'ShopEase Mobile Commerce', shortName: 'ShopEase Mobile', category: 'E-Commerce App', updated: '2 hours ago' },
      { id: 'proj-cartflow', name: 'CartFlow Checkout v2', shortName: 'CartFlow v2', category: 'Payments & Checkout', updated: 'Yesterday' },
      { id: 'proj-novamart', name: 'NovaMart Marketplace', shortName: 'NovaMart', category: 'Multi-Vendor Retail', updated: '3 days ago' }
    ],

    user: {
      name: 'Vaishnavi R.',
      initials: 'VR',
      email: 'vaishnavi.r@pmcopilot.io',
      role: 'Senior Product Manager',
      company: 'ShopEase Digital',
      timezone: 'IST (UTC+5:30)'
    },

    settings: {
      theme: 'forest-sage',
      defaultPage: 'dashboard',
      autoSavePrd: true,
      confidenceThreshold: 75,
      notifyHighPriority: true,
      notifyUploads: true,
      notifyReviews: true,
      notifyWeeklyDigest: false
    },

    notifications: [
      {
        id: 'notif-1',
        title: 'High-priority finding awaiting review',
        desc: 'UPI Checkout Timeout Recovery scored 9.2 priority and needs PM approval.',
        time: '18 min ago',
        unread: true,
        route: 'human-review'
      },
      {
        id: 'notif-2',
        title: 'Feedback dataset processed',
        desc: 'q4_app_store_reviews.csv (428 rows) completed sentiment & theme extraction.',
        time: '2 hours ago',
        unread: true,
        route: 'upload'
      },
      {
        id: 'notif-3',
        title: 'New PRD draft generated',
        desc: 'One-Tap Checkout Resilience PRD is ready for review and export.',
        time: 'Yesterday',
        unread: true,
        route: 'prd'
      },
      {
        id: 'notif-4',
        title: 'Theme spike detected',
        desc: 'Login & OTP delay mentions increased 24% compared to November.',
        time: '3 days ago',
        unread: false,
        route: 'themes'
      }
    ],

    trendData: [
      { month: 'Jul', reviews: 162, issues: 44 },
      { month: 'Aug', reviews: 198, issues: 51 },
      { month: 'Sep', reviews: 215, issues: 48 },
      { month: 'Oct', reviews: 244, issues: 62 },
      { month: 'Nov', reviews: 278, issues: 71 },
      { month: 'Dec', reviews: 324, issues: 64 }
    ],

    reviews: [
      {
        id: 'REV-1001',
        product: 'ShopEase Mobile App',
        text: 'Checkout timed out twice during UPI payment and deducted money before failing. Support refunded it in 3 days, but the entire experience was very stressful and made me hesitate before ordering again.',
        rating: 1,
        sentiment: 'Negative',
        confidence: 96,
        date: '2026-12-19',
        customer: 'Ananya Sharma',
        source: 'App Store',
        themes: ['Payment Failures & Checkout Errors']
      },
      {
        id: 'REV-1002',
        product: 'ShopEase Mobile App',
        text: 'OTP login takes over 2 minutes to arrive on iOS and sometimes logs me out right after I add items to the cart. Biometric sign-in would save a lot of hassle.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 93,
        date: '2026-12-18',
        customer: 'Rohan Mehta',
        source: 'iOS App Review',
        themes: ['Login & Authentication Issues', 'Missing Features']
      },
      {
        id: 'REV-1003',
        product: 'ShopEase Mobile App',
        text: 'Love the curated eco-friendly collections and fast delivery notifications. The clean checkout summary makes it the best shopping app I have used this year.',
        rating: 5,
        sentiment: 'Positive',
        confidence: 98,
        date: '2026-12-18',
        customer: 'Priya Nair',
        source: 'Google Play',
        themes: ['Customer Satisfaction']
      },
      {
        id: 'REV-1004',
        product: 'AeroBlend Kettle',
        text: 'Water heats quickly and the brushed stainless build feels genuinely premium. I wish the app sent a ready notification when the kettle hits target temperature.',
        rating: 4,
        sentiment: 'Positive',
        confidence: 84,
        date: '2026-12-17',
        customer: 'Kabir Verma',
        source: 'Web Storefront',
        themes: ['Missing Features', 'Product Quality']
      },
      {
        id: 'REV-1005',
        product: 'ShopEase Mobile App',
        text: 'Search filters reset every single time I go back from a product detail page. When comparing winter jackets across brands and sizes, this becomes extremely frustrating.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 91,
        date: '2026-12-16',
        customer: 'Sneha Kulkarni',
        source: 'Google Play',
        themes: ['Navigation Difficulties', 'Poor User Experience']
      },
      {
        id: 'REV-1006',
        product: 'NovaStep Running Shoes',
        text: 'The sizing chart ran slightly narrow so I had to exchange for half a size larger. Credit where it is due — the doorstep exchange pickup worked smoothly.',
        rating: 3,
        sentiment: 'Neutral',
        confidence: 79,
        date: '2026-12-15',
        customer: 'Arjun Rao',
        source: 'Email Survey',
        themes: ['Product Quality']
      },
      {
        id: 'REV-1007',
        product: 'ShopEase Mobile App',
        text: 'The app freezes for 4-5 seconds when scrolling through wishlist items or switching between Home and Orders tabs on Android 14 devices.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 95,
        date: '2026-12-14',
        customer: 'Vikram Desai',
        source: 'Google Play',
        themes: ['Slow Application Performance']
      },
      {
        id: 'REV-1008',
        product: 'ShopEase Mobile App',
        text: 'Would love price-drop alerts on wishlist items and saved size profiles so I stop selecting M/L filters on every browsing session.',
        rating: 4,
        sentiment: 'Positive',
        confidence: 82,
        date: '2026-12-14',
        customer: 'Meera Iyer',
        source: 'In-App Feedback',
        themes: ['Missing Features']
      },
      {
        id: 'REV-1009',
        product: 'LumaDesk LED Lamp',
        text: 'Bright, glare-free lighting and minimal Scandinavian design looks wonderful on my workspace. Packaging was completely plastic-free too.',
        rating: 5,
        sentiment: 'Positive',
        confidence: 97,
        date: '2026-12-13',
        customer: 'Devika Sen',
        source: 'Web Storefront',
        themes: ['Product Quality', 'Customer Satisfaction']
      },
      {
        id: 'REV-1010',
        product: 'CartFlow Checkout',
        text: 'My saved credit card option disappeared after the December update, forcing me to manually type card numbers and CVV on every order.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 90,
        date: '2026-12-12',
        customer: 'Siddharth Joshi',
        source: 'Support Ticket',
        themes: ['Payment Failures & Checkout Errors', 'Poor User Experience']
      },
      {
        id: 'REV-1011',
        product: 'ShopEase Mobile App',
        text: 'The live order tracking map is surprisingly accurate and my package arrived a full day ahead of schedule. Very satisfied overall.',
        rating: 5,
        sentiment: 'Positive',
        confidence: 96,
        date: '2026-12-11',
        customer: 'Neha Kapoor',
        source: 'App Store',
        themes: ['Customer Satisfaction']
      },
      {
        id: 'REV-1012',
        product: 'TrailPack 28L',
        text: 'Zippers feel solid and the laptop compartment has generous padding. Could benefit from a hidden back-panel pocket for passports while traveling.',
        rating: 4,
        sentiment: 'Positive',
        confidence: 81,
        date: '2026-12-10',
        customer: 'Aditya Menon',
        source: 'Web Storefront',
        themes: ['Missing Features', 'Product Quality']
      },
      {
        id: 'REV-1013',
        product: 'ShopEase Mobile App',
        text: 'Promo coupons fail to apply silently with no message explaining why the minimum cart value or category restriction was not met.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 92,
        date: '2026-12-09',
        customer: 'Ishita Banerjee',
        source: 'Support Ticket',
        themes: ['Poor User Experience', 'Payment Failures & Checkout Errors']
      },
      {
        id: 'REV-1014',
        product: 'ShopEase Mobile App',
        text: 'Delivery was rescheduled twice without any SMS or push notification. I had to keep opening the app manually every evening just to check status.',
        rating: 1,
        sentiment: 'Negative',
        confidence: 95,
        date: '2026-12-08',
        customer: 'Karan Malhotra',
        source: 'Google Play',
        themes: ['Delivery & Fulfillment Issues']
      },
      {
        id: 'REV-1015',
        product: 'PureAir Mini Purifier',
        text: 'Whisper-quiet in night mode and noticeably fresher air in the bedroom. Replacement filter packs are reasonably priced compared to competitors.',
        rating: 5,
        sentiment: 'Positive',
        confidence: 97,
        date: '2026-12-07',
        customer: 'Ritu Agarwal',
        source: 'Email Survey',
        themes: ['Customer Satisfaction', 'Product Quality']
      },
      {
        id: 'REV-1016',
        product: 'CartFlow Checkout',
        text: 'The checkout flow works fine when paying by card, though I noticed the order summary font is a bit small on compact phone screens.',
        rating: 3,
        sentiment: 'Neutral',
        confidence: 76,
        date: '2026-12-06',
        customer: 'Nikhil Gupta',
        source: 'In-App Feedback',
        themes: ['Poor User Experience']
      },
      {
        id: 'REV-1017',
        product: 'ShopEase Mobile App',
        text: 'Password reset link keeps redirecting me to a blank browser tab on mobile Safari. Took three attempts just to sign back into my account.',
        rating: 1,
        sentiment: 'Negative',
        confidence: 94,
        date: '2026-12-05',
        customer: 'Tanvi Deshmukh',
        source: 'Support Ticket',
        themes: ['Login & Authentication Issues']
      },
      {
        id: 'REV-1018',
        product: 'ShopEase Mobile App',
        text: 'Images load very slowly on 4G connections, and switching between product color variants stalls the screen for several seconds.',
        rating: 2,
        sentiment: 'Negative',
        confidence: 89,
        date: '2026-12-04',
        customer: 'Harshvardhan Roy',
        source: 'App Store',
        themes: ['Slow Application Performance']
      },
      {
        id: 'REV-1019',
        product: 'ShopEase Mobile App',
        text: 'Finding past invoices for warranty claims is buried four menus deep under Account. Please place an easy Download Invoice link right on the order card.',
        rating: 3,
        sentiment: 'Neutral',
        confidence: 80,
        date: '2026-12-03',
        customer: 'Shruti Patel',
        source: 'Email Survey',
        themes: ['Navigation Difficulties', 'Missing Features']
      },
      {
        id: 'REV-1020',
        product: 'ShopEase Mobile App',
        text: 'Package arrived damaged on one corner, though the inner box kept the headphones safe. Better cushioning would give more peace of mind.',
        rating: 3,
        sentiment: 'Neutral',
        confidence: 74,
        date: '2026-12-02',
        customer: 'Manish Tiwari',
        source: 'Web Storefront',
        themes: ['Delivery & Fulfillment Issues']
      }
    ],

    themes: [
      {
        id: 'thm-payment',
        name: 'Payment Failures & Checkout Errors',
        description: 'Users report UPI/card payment timeouts, money debited on failed attempts, vanished saved cards, and silent coupon validation failures.',
        mentions: 84,
        sentiment: 'Negative',
        severity: 'Critical',
        trend: '+19%',
        keywords: ['UPI timeout', 'saved card', 'coupon failed', 'double charge'],
        relatedReviewIds: ['REV-1001', 'REV-1010', 'REV-1013']
      },
      {
        id: 'thm-login',
        name: 'Login & Authentication Issues',
        description: 'Delayed OTP deliveries on iOS, unexpected session timeouts mid-checkout, and broken mobile password reset redirects.',
        mentions: 63,
        sentiment: 'Negative',
        severity: 'High',
        trend: '+24%',
        keywords: ['OTP delay', 'logged out', 'reset link', 'biometric login'],
        relatedReviewIds: ['REV-1002', 'REV-1017']
      },
      {
        id: 'thm-perf',
        name: 'Slow Application Performance',
        description: 'Noticeable UI freezes while scrolling wishlists, slow image rendering on 4G networks, and multi-second delays when switching tabs.',
        mentions: 58,
        sentiment: 'Negative',
        severity: 'High',
        trend: '+11%',
        keywords: ['app freezes', 'wishlist lag', '4G loading', 'tab delay'],
        relatedReviewIds: ['REV-1007', 'REV-1018']
      },
      {
        id: 'thm-ux',
        name: 'Poor User Experience',
        description: 'Unclear error states when coupons fail, cramped typography on compact screens, and redundant manual re-entry of user data.',
        mentions: 47,
        sentiment: 'Negative',
        severity: 'Medium',
        trend: '+6%',
        keywords: ['silent error', 'small font', 'manual entry', 'confusing state'],
        relatedReviewIds: ['REV-1005', 'REV-1010', 'REV-1013', 'REV-1016']
      },
      {
        id: 'thm-nav',
        name: 'Navigation Difficulties',
        description: 'Search filter state resets on back navigation and key utilities such as warranty invoices are buried too deeply in account menus.',
        mentions: 41,
        sentiment: 'Neutral',
        severity: 'Medium',
        trend: '+4%',
        keywords: ['filter reset', 'back button', 'invoice link', 'menu depth'],
        relatedReviewIds: ['REV-1005', 'REV-1019']
      },
      {
        id: 'thm-missing',
        name: 'Missing Features',
        description: 'High demand for price-drop alerts, saved size profiles, biometric authentication, one-tap invoice download, and smart device ready alerts.',
        mentions: 72,
        sentiment: 'Neutral',
        severity: 'Medium',
        trend: '+15%',
        keywords: ['price drop alert', 'size profile', 'passkey', 'invoice shortcut'],
        relatedReviewIds: ['REV-1002', 'REV-1004', 'REV-1008', 'REV-1012', 'REV-1019']
      },
      {
        id: 'thm-delivery',
        name: 'Delivery & Fulfillment Issues',
        description: 'Silent delivery rescheduling without proactive SMS/push updates and occasional outer-box damage during transit.',
        mentions: 36,
        sentiment: 'Negative',
        severity: 'Medium',
        trend: '-5%',
        keywords: ['rescheduled', 'no alert', 'damaged box', 'tracking'],
        relatedReviewIds: ['REV-1014', 'REV-1020']
      },
      {
        id: 'thm-quality',
        name: 'Product Quality & Satisfaction',
        description: 'Strong praise for eco-friendly packaging, quiet appliances, and build quality; minor sizing chart inconsistencies on footwear.',
        mentions: 92,
        sentiment: 'Positive',
        severity: 'Low',
        trend: '+18%',
        keywords: ['premium build', 'plastic-free', 'sizing chart', 'fast delivery'],
        relatedReviewIds: ['REV-1003', 'REV-1004', 'REV-1006', 'REV-1009', 'REV-1011', 'REV-1015']
      }
    ],

    features: [
      {
        id: 'feat-1',
        name: 'Checkout Resilience & Auto-Recovery',
        description: 'Add idempotent UPI/card retry handling, real-time pending transaction status polling, and instant refund transparency banners when a payment times out.',
        requests: 64,
        category: 'Checkout & Payments',
        problems: ['Payment Failures & Checkout Errors'],
        relatedReviewIds: ['REV-1001', 'REV-1010'],
        impact: 9.5,
        businessValue: 9.4,
        effort: 'Medium',
        effortScore: 5,
        reason: 'Directly prevents lost revenue and severe trust erosion from failed payment deductions during peak traffic.'
      },
      {
        id: 'feat-2',
        name: 'Biometric & Passkey Sign-In',
        description: 'Enable Face ID / Touch ID and persistent trusted-device sessions with faster SMS/WhatsApp OTP fallback to eliminate login drop-offs.',
        requests: 52,
        category: 'Auth & Security',
        problems: ['Login & Authentication Issues', 'Missing Features'],
        relatedReviewIds: ['REV-1002', 'REV-1017'],
        impact: 8.8,
        businessValue: 8.5,
        effort: 'Medium',
        effortScore: 4,
        reason: 'Reduces authentication friction on repeat sessions and resolves rising iOS OTP delay complaints.'
      },
      {
        id: 'feat-3',
        name: 'Persistent Search & Filter State',
        description: 'Preserve active filters, sort order, and scroll position when navigating between search results and product detail pages.',
        requests: 39,
        category: 'UX & Navigation',
        problems: ['Navigation Difficulties', 'Poor User Experience'],
        relatedReviewIds: ['REV-1005'],
        impact: 8.2,
        businessValue: 7.9,
        effort: 'Low',
        effortScore: 2,
        reason: 'High quick-win ROI: minimal engineering effort with immediate lift in product comparison and add-to-cart rate.'
      },
      {
        id: 'feat-4',
        name: 'Wishlist & Image Performance Boost',
        description: 'Implement virtualized list scrolling, adaptive WebP compression for 4G networks, and background tab prefetching on Android.',
        requests: 47,
        category: 'Performance',
        problems: ['Slow Application Performance'],
        relatedReviewIds: ['REV-1007', 'REV-1018'],
        impact: 8.6,
        businessValue: 8.0,
        effort: 'Medium',
        effortScore: 5,
        reason: 'Resolves 4–5 second freezes on mid-tier Android devices, improving session duration and engagement.'
      },
      {
        id: 'feat-5',
        name: 'Price-Drop Alerts & Saved Size Profiles',
        description: 'Allow shoppers to save default apparel/footwear sizes and opt into automatic notifications when wishlisted items drop in price.',
        requests: 43,
        category: 'Wishlist & Personalization',
        problems: ['Missing Features'],
        relatedReviewIds: ['REV-1008', 'REV-1006'],
        impact: 7.8,
        businessValue: 8.4,
        effort: 'Medium',
        effortScore: 5,
        reason: 'Drives repeat app opens, higher wishlist conversion, and reduces size-related returns.'
      },
      {
        id: 'feat-6',
        name: 'Proactive Delivery Reschedule Alerts',
        description: 'Trigger immediate SMS, email, and push alerts whenever a courier changes an estimated delivery window, with a one-tap reschedule link.',
        requests: 31,
        category: 'Fulfillment',
        problems: ['Delivery & Fulfillment Issues'],
        relatedReviewIds: ['REV-1014'],
        impact: 7.4,
        businessValue: 6.8,
        effort: 'Low',
        effortScore: 3,
        reason: 'Low effort webhook-driven notification upgrade that cuts "Where is my order?" support tickets.'
      },
      {
        id: 'feat-7',
        name: 'Transparent Coupon Eligibility Messaging',
        description: 'Show clear inline explanations on cart items indicating exact unmet conditions (minimum spend, excluded category, expiry) when a coupon fails.',
        requests: 29,
        category: 'Checkout & Payments',
        problems: ['Poor User Experience', 'Payment Failures & Checkout Errors'],
        relatedReviewIds: ['REV-1013'],
        impact: 7.5,
        businessValue: 7.3,
        effort: 'Low',
        effortScore: 2,
        reason: 'Quick UX fix that prevents checkout abandonment from silent promo code failures.'
      },
      {
        id: 'feat-8',
        name: 'One-Tap Invoice Download on Order Cards',
        description: 'Surface a direct PDF invoice download button on the main order history card instead of burying it inside Account settings.',
        requests: 22,
        category: 'UX & Navigation',
        problems: ['Navigation Difficulties', 'Missing Features'],
        relatedReviewIds: ['REV-1019'],
        impact: 5.9,
        businessValue: 5.4,
        effort: 'Low',
        effortScore: 2,
        reason: 'Straightforward convenience improvement; helpful for warranty claims and business buyers.'
      },
      {
        id: 'feat-9',
        name: 'Smart Appliance Ready Push Alerts',
        description: 'Optional IoT companion notifications for compatible appliances (e.g., AeroBlend Kettle) when cycles finish.',
        requests: 14,
        category: 'Wishlist & Personalization',
        problems: ['Missing Features'],
        relatedReviewIds: ['REV-1004'],
        impact: 4.8,
        businessValue: 4.6,
        effort: 'High',
        effortScore: 8,
        reason: 'Nice-to-have hardware integration with niche audience reach relative to high firmware effort.'
      }
    ],

    reviewQueue: [
      {
        id: 'hr-1',
        type: 'Feature',
        title: 'Checkout Resilience & Auto-Recovery',
        description: 'Prioritize idempotent UPI/card retry flow and pending-payment banner to reduce abandoned checkouts after network timeouts.',
        suggestedPriority: 'High',
        status: 'Pending',
        confidence: 94,
        evidence: 'REV-1001: "Checkout timed out twice during UPI payment and deducted money before failing." — plus 63 similar mentions.',
        comments: []
      },
      {
        id: 'hr-2',
        type: 'Theme',
        title: 'Login & Authentication Issues (+24% MoM)',
        description: 'Detected notable spike in delayed iOS OTP delivery and unexpected session logouts following the v4.8 release.',
        suggestedPriority: 'High',
        status: 'Pending',
        confidence: 91,
        evidence: 'REV-1002: "OTP login takes over 2 minutes to arrive on iOS and sometimes logs me out right after I add items."',
        comments: [{ author: 'Vaishnavi R.', text: 'Confirmed with mobile eng that SMS gateway latency spiked on Dec 12.', time: 'Yesterday' }]
      },
      {
        id: 'hr-3',
        type: 'Priority',
        title: 'Persistent Search & Filter State',
        description: 'Elevated to High priority as a quick win (Effort: Low, Impact: 8.2/10) to restore filter memory during back navigation.',
        suggestedPriority: 'High',
        status: 'Approved',
        confidence: 88,
        evidence: 'REV-1005: "Search filters reset every time I go back from a product page."',
        comments: [{ author: 'Vaishnavi R.', text: 'Approved for Sprint 24 frontend backlog.', time: '2 days ago' }]
      },
      {
        id: 'hr-4',
        type: 'Problem',
        title: 'Silent Coupon Validation Failures',
        description: 'Users receive no feedback explaining why promo codes fail to apply, causing cart abandonment and support contacts.',
        suggestedPriority: 'Medium',
        status: 'Modified',
        confidence: 86,
        evidence: 'REV-1013: "Coupons fail to apply silently with no clear message explaining why minimum cart value was not met."',
        comments: [{ author: 'Vaishnavi R.', text: 'Adjusted from Low to Medium to bundle with Checkout Resilience copy refresh.', time: '3 days ago' }]
      },
      {
        id: 'hr-5',
        type: 'Feature',
        title: 'Smart Appliance Ready Push Alerts',
        description: 'Build companion push alerts for smart kettle/purifier models when heating or filter cycles complete.',
        suggestedPriority: 'Low',
        status: 'Pending',
        confidence: 71,
        evidence: 'REV-1004: "Wish the mobile app sent a ready alert when it finishes."',
        comments: []
      },
      {
        id: 'hr-6',
        type: 'Problem',
        title: 'Redundant Packaging Cushions Request',
        description: 'Single transit damage complaint suggested switching to heavier foam inserts, conflicting with eco-friendly packaging goals.',
        suggestedPriority: 'Low',
        status: 'Rejected',
        confidence: 62,
        evidence: 'REV-1020: "Package arrived damaged on one corner, though inner box kept the headphones safe."',
        comments: [{ author: 'Vaishnavi R.', text: 'Rejected foam proposal — explore biodegradable honeycomb paper instead.', time: '4 days ago' }]
      }
    ],

    prds: [
      {
        id: 'prd-1',
        productName: 'ShopEase Checkout Resilience & Auto-Recovery',
        version: 'v1.2',
        status: 'Approved',
        priority: 'High',
        updated: '2026-12-19',
        overview: 'Eliminate silent payment failures and anxious double-charge experiences during UPI and card checkout on ShopEase Mobile by introducing idempotent retries, live status polling, and transparent refund messaging.',
        problemStatement: 'Payment Failures & Checkout Errors is our #1 negative theme (84 mentions, +19% MoM). Customers report money being debited after checkout timeouts without clear status feedback, eroding trust and lowering conversion.',
        targetUsers: 'Mobile shoppers paying via UPI or saved credit/debit cards on iOS and Android (especially users on intermittent 4G/5G networks).',
        businessObjectives: '- Reduce checkout drop-off from payment timeouts by 35% within 60 days.\n- Cut payment-status support tickets by 50%.\n- Restore saved card availability parity across app versions.',
        functionalRequirements: '- Idempotency key attached to every payment initiation request.\n- Real-time pending transaction tracker polling gateway status every 3 seconds (up to 45s).\n- Clear retry CTA without creating duplicate orders.\n- Inline banner showing automated refund SLA and reference ID for failed debits.\n- Restore saved tokenized card selector on CartFlow Checkout v2.',
        nonFunctionalRequirements: '- Payment status endpoint p95 latency under 400ms.\n- Zero duplicate debit records under simulated network disconnects.\n- Full PCI-DSS compliance and encrypted token storage.\n- Accessible WCAG AA contrast and screen-reader announcements on status transitions.',
        userStories: 'As a mobile shopper paying via UPI, I want to see live confirmation if my payment is still processing so that I do not accidentally pay twice.\nAs a returning buyer, I want my saved card securely available at checkout so that I do not have to re-type card details.\nAs a shopper whose debit failed, I want an instant refund tracking reference right on screen so that I feel confident contacting support is unnecessary.',
        acceptanceCriteria: '- Given a timeout during UPI callback, the app displays "Verifying payment" state instead of a generic error.\n- Given a confirmed failure after debit, an automated refund reference ID appears within 10 seconds.\n- Given a user clicks Retry, the same order session is reused with zero duplicate orders.\n- Given an iOS/Android user with saved cards, the selector renders in under 500ms.',
        successMetrics: '- Checkout completion rate on UPI orders: +4.2 percentage points.\n- Payment-related support tickets per 1,000 orders: from 18.4 to <9.0.\n- Average recovery time after transient timeout: <15 seconds.\n- Post-checkout CSAT score: >= 4.6 / 5.0.'
      },
      {
        id: 'prd-2',
        productName: 'Biometric & Passkey Authentication',
        version: 'v1.0',
        status: 'Draft',
        priority: 'High',
        updated: '2026-12-16',
        overview: 'Introduce Face ID / Touch ID and WebAuthn passkeys alongside improved SMS/WhatsApp OTP fallback to fix rising login delays and unexpected session timeouts.',
        problemStatement: 'Login & Authentication Issues surged 24% MoM (63 mentions), driven by slow iOS OTP arrivals (>2 minutes) and premature logouts after cart additions.',
        targetUsers: 'Repeat ShopEase customers on iOS 16+ and Android 12+ who sign in weekly to browse, track orders, or check out.',
        businessObjectives: '- Cut average login completion time from 48 seconds to under 5 seconds.\n- Reduce login-stage cart abandonment by 25%.\n- Improve repeat session retention by 12%.',
        functionalRequirements: '- Optional biometric opt-in prompt after successful sign-in.\n- Seamless passkey sync across devices.\n- Secondary WhatsApp OTP option if SMS does not arrive within 20 seconds.\n- Fix deep-link redirect handler for mobile Safari password resets.',
        nonFunctionalRequirements: '- Zero biometric data leaves the user device.\n- 99.95% auth gateway availability.\n- Automatic fallback to OTP when biometrics fail 3 consecutive times.',
        userStories: 'As a returning shopper, I want to unlock my account with Face ID so that I can check out immediately.\nAs an iOS user facing delayed SMS, I want a WhatsApp OTP option after 20 seconds so that I am not locked out.',
        acceptanceCriteria: '- Biometric login completes within 2 seconds on supported devices.\n- Session refresh extends silently without dropping active cart contents.\n- Password reset link opens natively inside the app or valid web view.',
        successMetrics: '- Median sign-in duration: <5s.\n- OTP resend rate: reduced by 60%.\n- Auth-related 1-star reviews: -40% within 45 days.'
      }
    ],

    uploadedFiles: [
      {
        id: 'file-1',
        name: 'q4_app_store_reviews.csv',
        type: 'CSV',
        size: '284 KB',
        rows: 428,
        date: '2026-12-19',
        status: 'Processed',
        progress: 100,
        previewText: SAMPLE_CSV
      },
      {
        id: 'file-2',
        name: 'december_ecommerce_survey.xlsx',
        type: 'XLSX',
        size: '1.2 MB',
        rows: 615,
        date: '2026-12-15',
        status: 'Processed',
        progress: 100,
        previewText: 'Excel workbook containing 2 sheets:\n- Sheet1: Survey_Responses (615 rows, 8 columns)\n- Sheet2: NPS_Summary (Q4 Cohort breakdown)\n\nKey columns detected: review_id, product_name, review_text, rating, date, channel.'
      },
      {
        id: 'file-3',
        name: 'support_ticket_summary_nov.pdf',
        type: 'PDF',
        size: '842 KB',
        rows: null,
        date: '2026-12-10',
        status: 'Ready',
        progress: 100,
        previewText: 'PDF Report Summary — November Support Escalations\n\nTotal tickets analyzed: 1,142\nTop escalation categories:\n1. UPI payment pending / timeout (31%)\n2. OTP delay & password reset (19%)\n3. Delivery reschedule notices (14%)\n4. Coupon eligibility confusion (11%)'
      }
    ],

    documents: [
      {
        id: 'doc-1',
        name: 'q4_app_store_reviews.csv',
        type: 'CSV Dataset',
        category: 'Dataset',
        date: '2026-12-19',
        size: '284 KB',
        status: 'Processed',
        sourceId: 'file-1',
        content: SAMPLE_CSV
      },
      {
        id: 'doc-2',
        name: 'ShopEase Checkout Resilience & Auto-Recovery PRD',
        type: 'PRD',
        category: 'PRD',
        date: '2026-12-19',
        size: '64 KB',
        status: 'Approved',
        sourceId: 'prd-1',
        content: ''
      },
      {
        id: 'doc-3',
        name: 'Biometric & Passkey Authentication PRD',
        type: 'PRD',
        category: 'PRD',
        date: '2026-12-16',
        size: '48 KB',
        status: 'Draft',
        sourceId: 'prd-2',
        content: ''
      },
      {
        id: 'doc-4',
        name: 'december_ecommerce_survey.xlsx',
        type: 'Excel Dataset',
        category: 'Dataset',
        date: '2026-12-15',
        size: '1.2 MB',
        status: 'Processed',
        sourceId: 'file-2',
        content: 'Excel survey dataset with 615 customer responses across checkout, performance, and delivery satisfaction.'
      },
      {
        id: 'doc-5',
        name: 'support_ticket_summary_nov.pdf',
        type: 'PDF Report',
        category: 'Report',
        date: '2026-12-10',
        size: '842 KB',
        status: 'Ready',
        sourceId: 'file-3',
        content: 'November Support Escalations PDF summary covering top ticket categories and resolution times.'
      }
    ],

    activity: [
      { id: 'act-1', text: 'PRD "Checkout Resilience & Auto-Recovery" marked Approved', time: '2 hours ago', tone: 'forest', route: 'prd' },
      { id: 'act-2', text: 'Uploaded q4_app_store_reviews.csv (428 rows processed)', time: '5 hours ago', tone: 'sage', route: 'upload' },
      { id: 'act-3', text: 'Theme Extraction Agent flagged +24% spike in Login & OTP issues', time: 'Yesterday', tone: 'warn', route: 'themes' },
      { id: 'act-4', text: 'Prioritization Agent ranked 3 High-Priority features for Q1', time: '2 days ago', tone: 'forest', route: 'prioritization' },
      { id: 'act-5', text: 'Rejected redundant foam packaging suggestion in Human Review', time: '4 days ago', tone: 'sage', route: 'human-review' }
    ]
  };

  window.PMCopilot.SAMPLE_CSV = SAMPLE_CSV;
  window.PMCopilot.INITIAL_DATA = INITIAL_DATA;
})();
