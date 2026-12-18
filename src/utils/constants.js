// Centralized design tokens, route definitions, and status constants

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  COMPLETE_PROFILE: '/complete-profile',
  MY_ASSISTANCE: '/dashboard/beneficiary', // Need Help user role
  HELPER_DASHBOARD: '/dashboard/volunteer',
  FAMILY_DASHBOARD: '/dashboard/caregiver',
  ADMIN_DASHBOARD: '/dashboard/admin',
  ACCESSIBILITY: '/accessibility-statement',
  PRIVACY: '/privacy',
  TERMS: '/terms',
};

export const DESIGN_TOKENS = {
  primary: '#0F766E',
  primaryHover: '#115E59',
  secondary: '#1D4ED8',
  canvas: '#FAF9F6',
  card: '#FFFFFF',
  textMain: '#0F172A',
  textSecondary: '#475569',
};

// Map internal status values & display labels with plain English + Telugu explanations
export const BOOKING_TIMELINE_STAGES = [
  {
    key: 'Booking Submitted',
    aliases: ['Request Submitted', 'Booking Submitted'],
    enTitle: 'Booking Submitted',
    teTitle: 'బుకింగ్ సమర్పించబడింది',
    enDesc: 'We received your request and saved your details.',
    teDesc: 'మీ అభ్యర్థన మాకు అందింది మరియు వివరాలు భద్రపరచబడ్డాయి.',
  },
  {
    key: 'Finding a Helper',
    aliases: ['Searching for Volunteers', 'Finding a Helper'],
    enTitle: 'Finding a Helper',
    teTitle: 'సహాయకుడిని వెతుకుతున్నాము',
    enDesc: 'Looking for verified helpers who speak your language.',
    teDesc: 'మీ భాష మాట్లాడే ధృవీకరించబడిన సహాయకుల కోసం చూస్తున్నాము.',
  },
  {
    key: 'Approval Pending',
    aliases: ['Eligibility Review', 'Approval Required', 'Approval Pending'],
    enTitle: 'Approval Pending',
    teTitle: 'ఆమోదం పెండింగ్‌లో ఉంది',
    enDesc: 'Checking helper details or exam authority approval.',
    teDesc: 'సహాయకుడి వివరాలు లేదా పరీక్షా అధికారి ఆమోదాన్ని తనిఖీ చేస్తున్నాము.',
  },
  {
    key: 'Helper Confirmed',
    aliases: ['Volunteer Confirmed', 'Helper Confirmed'],
    enTitle: 'Helper Confirmed',
    teTitle: 'సహాయకుడు నిర్ధారించబడ్డారు',
    enDesc: 'Your helper has accepted and is ready to assist you.',
    teDesc: 'మీ సహాయకుడు అంగీకరించారు మరియు సహాయం చేయడానికి సిద్ధంగా ఉన్నారు.',
  },
  {
    key: 'Assistance Scheduled',
    aliases: ['Assistance Scheduled', 'In Progress'],
    enTitle: 'Assistance Scheduled',
    teTitle: 'సహాయం షెడ్యూల్ చేయబడింది',
    enDesc: 'Your date, time, and place are confirmed.',
    teDesc: 'మీ తేదీ, సమయం మరియు స్థలం నిర్ధారించబడ్డాయి.',
  },
  {
    key: 'Completed',
    aliases: ['Completed'],
    enTitle: 'Completed',
    teTitle: 'పూర్తయింది',
    enDesc: 'Your assistance session has finished.',
    teDesc: 'మీ సహాయ సెషన్ పూర్తయింది.',
  },
];

export const SPECIAL_STATUS_EXPLANATIONS = {
  Cancelled: {
    enTitle: 'Booking Cancelled',
    teTitle: 'బుకింగ్ రద్దు చేయబడింది',
    enDesc: 'This booking was cancelled and no helper will visit.',
    teDesc: 'ఈ బుకింగ్ రద్దు చేయబడింది.',
  },
  Rejected: {
    enTitle: 'Not Approved',
    teTitle: 'ఆమోదించబడలేదు',
    enDesc: 'This request could not be approved under current guidelines.',
    teDesc: 'ప్రస్తుత నిబంధనల ప్రకారం ఈ అభ్యర్థన ఆమోదించబడలేదు.',
  },
  'Replacement Pending': {
    enTitle: 'Finding a Replacement Helper',
    teTitle: 'ప్రత్యామ్నాయ సహాయకుడిని వెతుకుతున్నాము',
    enDesc: 'Your previous helper could not make it. We are arranging a replacement.',
    teDesc: 'ముందు సహాయకుడు రాలేకపోతున్నారు. మేము మరొక సహాయకుడిని ఏర్పాటు చేస్తున్నాము.',
  },
  Draft: {
    enTitle: 'Saved Draft',
    teTitle: 'డ్రాఫ్ట్‌గా సేవ్ చేయబడింది',
    enDesc: 'You can finish and submit this booking anytime.',
    teDesc: 'మీరు ఎప్పుడైనా ఈ బుకింగ్‌ను పూర్తి చేసి సమర్పించవచ్చు.',
  },
};

export function getDisplayBookingStatus(rawStatus) {
  for (const stage of BOOKING_TIMELINE_STAGES) {
    if (stage.aliases.includes(rawStatus)) return stage.enTitle;
  }
  return rawStatus;
}
