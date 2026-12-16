export type Language = 'en' | 'te' | 'hi' | 'ta' | 'kn';

export interface Translation {
  appName: string;
  appTagline: string;
  nav: Record<
    'overview' | 'patientAnalytics' | 'riskPrediction' | 'triage' | 'trust' | 'shadowAlerts' | 'carebridge' | 'explainableAI' | 'settings',
    string
  >;
  systemStatus: string;
  demoMode: string;
  welcomeBack: string;
  currentDateLabel: string;
  role: string;
  searchPlaceholder: string;
  notifications: string;
  language: string;
  profile: string;
  signOut: string;
  accountSettings: string;
  kpi: {
    totalPatients: string;
    totalPatientsSub: string;
    vsLastMonth: string;
    highRisk: string;
    highRiskSub: string;
    ofPopulation: string;
    avgRiskScore: string;
    avgRiskSub: string;
    scoreScale: string;
    dataReliability: string;
    dataReliabilitySub: string;
    reliabilityNote: string;
  };
  disclaimer: string;
  charts: {
    riskDistribution: string;
    riskDistributionSub: string;
    totalPatients: string;
    patients: string;
    riskCategory: string;
    riskCategorySub: string;
    category: string;
    count: string;
    share: string;
    admissionTrends: string;
    admissionTrendsSub: string;
    admissions: string;
    dataSource: string;
    dataSourceSub: string;
    dataSourceNote: string;
    contribution: string;
  };
  table: {
    title: string;
    subtitle: string;
    patientId: string;
    age: string;
    riskScore: string;
    trustScore: string;
    riskCategory: string;
    activeAlerts: string;
    triagePriority: string;
    action: string;
    viewDetails: string;
    searchPlaceholder: string;
    allCategories: string;
    allPriorities: string;
    noResults: string;
    noResultsSub: string;
    clearSearch: string;
    showing: string;
    of: string;
    prev: string;
    next: string;
  };
  risk: {
    low: string;
    moderate: string;
    high: string;
    critical: string;
  };
  triage: {
    high: string;
    medium: string;
    low: string;
  };
  categories: {
    cardiovascular: string;
    metabolic: string;
    respiratory: string;
    renal: string;
    neurological: string;
  };
  sources: {
    ehr: string;
    claims: string;
    sdoh: string;
    behavioral: string;
    clinicalLabs: string;
  };
  chatbot: {
    openChat: string;
    closeChat: string;
    title: string;
    subtitle: string;
    onlineDemo: string;
    demoNotice: string;
    inputPlaceholder: string;
    send: string;
    clear: string;
    typing: string;
    suggestionsTitle: string;
    suggestions: string[];
    responses: Record<string, string>;
    fallback: string;
  };
  footer: string;
  months: string[];
  pages: {
    analyticsTitle: string;
    analyticsSub: string;
    ageDistribution: string;
    genderSplit: string;
    male: string;
    female: string;
    avgAge: string;
    avgTrust: string;
    years: string;
    predictionTitle: string;
    predictionSub: string;
    ageLabel: string;
    bmiLabel: string;
    systolicBP: string;
    glucose: string;
    smoker: string;
    yes: string;
    no: string;
    activityLevel: string;
    activityLow: string;
    activityModerate: string;
    activityHigh: string;
    calculate: string;
    reset: string;
    resultTitle: string;
    adviceHigh: string;
    adviceModerate: string;
    adviceLow: string;
    predictionNote: string;
    triageTitle: string;
    triageSub: string;
    markReviewed: string;
    reviewed: string;
    trustTitle: string;
    trustSub: string;
    completeness: string;
    consistency: string;
    timeliness: string;
    alertsTitle: string;
    alertsSub: string;
    acknowledge: string;
    acknowledged: string;
    noAlerts: string;
    carebridgeTitle: string;
    carebridgeSub: string;
    carePlan: string;
    markComplete: string;
    completed: string;
    xaiTitle: string;
    xaiSub: string;
    selectPatient: string;
    topFactors: string;
    factorAge: string;
    factorConditions: string;
    factorVitals: string;
    factorLabs: string;
    factorLifestyle: string;
    xaiNote: string;
    settingsTitle: string;
    settingsSub: string;
    preferences: string;
    emailAlerts: string;
    desktopAlerts: string;
    save: string;
    saved: string;
    roleDoctor: string;
    rolePatient: string;
    errFields: string;
  };
  portal: {
    appointments: string;
    requestTitle: string;
    date: string;
    reason: string;
    reasonPlaceholder: string;
    sendRequest: string;
    statusPending: string;
    statusApproved: string;
    statusDeclined: string;
    approve: string;
    decline: string;
    scheduleTitle: string;
    noAppointments: string;
    messages: string;
    messagesSub: string;
    typeMessage: string;
    send: string;
    noMessages: string;
    documents: string;
    attachFile: string;
    uploading: string;
    noDocuments: string;
    download: string;
    fileTooLarge: string;
    uploadFailed: string;
    medications: string;
    medicationsSub: string;
    addMedication: string;
    medName: string;
    dosage: string;
    frequency: string;
    instructions: string;
    markTaken: string;
    takenToday: string;
    noMedications: string;
    prescriptionTitle: string;
    stopMed: string;
    restartMed: string;
    videoConsult: string;
    joinMeeting: string;
    meetingLink: string;
    meetingPlaceholder: string;
    saveLink: string;
    exportCalendar: string;
    exportGoogle: string;
    exportOutlook: string;
    reminderTitle: string;
    reminderBody: string;
  };
}

const en: Translation = {
  appName: 'RISKWISE AI',
  appTagline: 'Health Risk Intelligence',
  nav: {
    overview: 'Overview',
    patientAnalytics: 'Patient Analytics',
    riskPrediction: 'Risk Prediction',
    triage: 'TRIAGE',
    trust: 'TRUST',
    shadowAlerts: 'SHADOW Alerts',
    carebridge: 'CAREBRIDGE',
    explainableAI: 'Explainable AI',
    settings: 'Settings',
  },
  systemStatus: 'All systems operational',
  demoMode: 'Demo Mode',
  welcomeBack: 'Welcome back!',
  currentDateLabel: 'Today',
  role: 'Healthcare Administrator',
  searchPlaceholder: 'Search patients by ID...',
  notifications: 'Notifications',
  language: 'Language',
  profile: 'Profile',
  signOut: 'Sign out',
  accountSettings: 'Account settings',
  kpi: {
    totalPatients: 'Total Patients',
    totalPatientsSub: 'Under active monitoring',
    vsLastMonth: 'vs last month',
    highRisk: 'High-Risk Patients',
    highRiskSub: 'Requiring early intervention',
    ofPopulation: 'of total population',
    avgRiskScore: 'Average Risk Score',
    avgRiskSub: 'Across monitored population',
    scoreScale: 'Scale 0–100 (synthetic)',
    dataReliability: 'Data Reliability Score',
    dataReliabilitySub: 'TRUST index',
    reliabilityNote: 'Based on data completeness & consistency',
  },
  disclaimer: 'All values shown are synthetic demonstration data — not actual model outputs.',
  charts: {
    riskDistribution: 'Patient Risk Distribution',
    riskDistributionSub: 'Population segmented by predicted risk level',
    totalPatients: 'Total Patients',
    patients: 'patients',
    riskCategory: 'Risk Category Overview',
    riskCategorySub: 'Patients grouped by clinical risk category',
    category: 'Category',
    count: 'Patients',
    share: 'Share',
    admissionTrends: 'Patient Admission Trends',
    admissionTrendsSub: 'Monthly admissions over the last 12 months',
    admissions: 'Admissions',
    dataSource: 'Multi-Source Data Contribution',
    dataSourceSub: 'Data sources considered by the RISKWISE AI framework',
    dataSourceNote: 'Percentages are illustrative UI values and do not represent actual model feature importance.',
    contribution: 'Contribution',
  },
  table: {
    title: 'Patient Risk Priority',
    subtitle: 'Synthetic records for demonstration — no real patient data',
    patientId: 'Patient ID',
    age: 'Age',
    riskScore: 'Risk Score',
    trustScore: 'Trust Score',
    riskCategory: 'Risk Category',
    activeAlerts: 'Active Alerts',
    triagePriority: 'Triage Priority',
    action: 'Action',
    viewDetails: 'View details',
    searchPlaceholder: 'Search by patient ID...',
    allCategories: 'All risk categories',
    allPriorities: 'All priorities',
    noResults: 'No matching records',
    noResultsSub: 'Try a different patient ID or adjust the filters above.',
    clearSearch: 'Clear filters',
    showing: 'Showing',
    of: 'of',
    prev: 'Previous',
    next: 'Next',
  },
  risk: {
    low: 'Low',
    moderate: 'Moderate',
    high: 'High',
    critical: 'Critical',
  },
  triage: {
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  },
  categories: {
    cardiovascular: 'Cardiovascular',
    metabolic: 'Metabolic',
    respiratory: 'Respiratory',
    renal: 'Renal',
    neurological: 'Neurological',
  },
  sources: {
    ehr: 'Electronic Health Records',
    claims: 'Healthcare Claims',
    sdoh: 'Social Determinants of Health',
    behavioral: 'Behavioral Data',
    clinicalLabs: 'Clinical & Laboratory Data',
  },
  chatbot: {
    openChat: 'Open RISKWISE AI Assistant',
    closeChat: 'Close assistant',
    title: 'RISKWISE AI Assistant',
    subtitle: 'Healthcare analytics assistant',
    onlineDemo: 'Online · Demo',
    demoNotice: 'This is a demonstration assistant. It explains dashboard concepts and synthetic data only — it cannot diagnose patients or provide clinical advice.',
    inputPlaceholder: 'Ask about the dashboard...',
    send: 'Send',
    clear: 'Clear conversation',
    typing: 'Assistant is typing',
    suggestionsTitle: 'Suggested questions',
    suggestions: [
      'What is RISKWISE AI?',
      'Explain patient risk categories.',
      'What does the TRUST score represent?',
      'How does multi-source healthcare analysis work?',
      'What is TRIAGE?',
      'How can early intervention help patients?',
    ],
    responses: {
      whatIsRiskwise:
        'RISKWISE AI is an AI-powered multi-source health risk prediction and early intervention framework. It analyzes healthcare data from multiple sources, identifies potential patient health risks, provides explainable risk assessments, and supports early clinical intervention. This dashboard is a frontend demonstration using synthetic data.',
      riskCategories:
        'Patients are grouped into four risk categories: Low — routine monitoring; Moderate — periodic review recommended; High — early intervention pathway; Critical — immediate clinical attention. In this demo, the categories are illustrative and based on synthetic risk scores.',
      trust:
        'The TRUST score represents data reliability — how complete and consistent the underlying data for a patient is. A high TRUST score means the risk assessment rests on solid, multi-source data. In this demo, TRUST values are synthetic placeholders.',
      multiSource:
        'RISKWISE AI considers five data sources: Electronic Health Records, Healthcare Claims, Social Determinants of Health, Behavioral Data, and Clinical & Laboratory Data. Combining sources gives a fuller picture of patient health. The contribution percentages shown are illustrative UI values, not real model outputs.',
      triage:
        'TRIAGE is the prioritization layer of RISKWISE AI. It ranks patients by urgency — High, Medium, or Low priority — so care teams can focus early interventions where they matter most. The priorities in this demo are synthetic.',
      earlyIntervention:
        'Early intervention means identifying rising risks before they become acute events. By flagging high-risk patients early, care teams can schedule reviews, adjust care plans, and prevent complications — improving outcomes and reducing costs. This dashboard demonstrates the concept with synthetic data.',
    },
    fallback:
      "I'm a demonstration assistant, so I can only explain dashboard concepts like risk categories, TRUST scores, TRIAGE, multi-source analysis, and early intervention. Try one of the suggested questions below.",
  },
  pages: {
    analyticsTitle: 'Patient Analytics',
    analyticsSub: 'Demographic overview of the monitored population (synthetic data)',
    ageDistribution: 'Age Distribution',
    genderSplit: 'Gender Split',
    male: 'Male',
    female: 'Female',
    avgAge: 'Average Age',
    avgTrust: 'Average Trust Score',
    years: 'years',
    predictionTitle: 'Risk Prediction',
    predictionSub: 'Illustrative risk calculator — adjust the parameters to see a synthetic score',
    ageLabel: 'Age',
    bmiLabel: 'BMI',
    systolicBP: 'Systolic Blood Pressure',
    glucose: 'Fasting Glucose',
    smoker: 'Current smoker',
    yes: 'Yes',
    no: 'No',
    activityLevel: 'Physical Activity',
    activityLow: 'Low',
    activityModerate: 'Moderate',
    activityHigh: 'High',
    calculate: 'Calculate Illustrative Score',
    reset: 'Reset',
    resultTitle: 'Illustrative Result',
    adviceHigh: 'The synthetic result suggests elevated risk. In the demo workflow this patient would enter the early intervention pathway.',
    adviceModerate: 'The synthetic result suggests moderate risk. In the demo workflow a periodic review would be recommended.',
    adviceLow: 'The synthetic result suggests low risk. In the demo workflow routine monitoring would be recommended.',
    predictionNote: 'This calculator is a frontend demonstration only. It does not provide medical advice, diagnosis, or treatment recommendations.',
    triageTitle: 'TRIAGE',
    triageSub: 'Patient prioritization queue (synthetic demonstration data)',
    markReviewed: 'Mark reviewed',
    reviewed: 'Reviewed',
    trustTitle: 'TRUST',
    trustSub: 'Data reliability breakdown by source (illustrative values)',
    completeness: 'Completeness',
    consistency: 'Consistency',
    timeliness: 'Timeliness',
    alertsTitle: 'SHADOW Alerts',
    alertsSub: 'Active demonstration alerts generated from synthetic data',
    acknowledge: 'Acknowledge',
    acknowledged: 'Acknowledged',
    noAlerts: 'No active alerts. All caught up!',
    carebridgeTitle: 'CAREBRIDGE',
    carebridgeSub: 'Early intervention and care coordination (synthetic)',
    carePlan: 'Care Plan',
    markComplete: 'Mark complete',
    completed: 'Completed',
    xaiTitle: 'Explainable AI',
    xaiSub: 'Factor-level explanation of illustrative risk scores',
    selectPatient: 'Select patient',
    topFactors: 'Top Contributing Factors',
    factorAge: 'Age profile',
    factorConditions: 'Existing conditions',
    factorVitals: 'Vital signs',
    factorLabs: 'Laboratory results',
    factorLifestyle: 'Lifestyle factors',
    xaiNote: 'Factor weights are illustrative UI values and do not represent real model outputs.',
    settingsTitle: 'Settings',
    settingsSub: 'Dashboard preferences (stored locally in this browser)',
    preferences: 'Preferences',
    emailAlerts: 'Email alert summaries',
    desktopAlerts: 'Desktop notifications',
    save: 'Save preferences',
    saved: 'Preferences saved',
    roleDoctor: 'Doctor',
    rolePatient: 'Patient',
    errFields: 'Please fill in all fields.',
  },
  portal: {
    appointments: 'Appointments',
    requestTitle: 'Request follow-up appointment',
    date: 'Preferred date',
    reason: 'Reason',
    reasonPlaceholder: 'Briefly describe why you need a follow-up...',
    sendRequest: 'Send request',
    statusPending: 'Pending',
    statusApproved: 'Approved',
    statusDeclined: 'Declined',
    approve: 'Approve',
    decline: 'Decline',
    scheduleTitle: 'Appointment schedule',
    noAppointments: 'No appointments yet.',
    messages: 'Messages',
    messagesSub: 'Secure conversation about care plans and reviews',
    typeMessage: 'Type a message...',
    send: 'Send',
    noMessages: 'No messages yet. Start the conversation!',
    documents: 'Documents',
    attachFile: 'Attach document',
    uploading: 'Uploading...',
    noDocuments: 'No documents attached yet.',
    download: 'Download',
    fileTooLarge: 'File must be 10 MB or smaller.',
    uploadFailed: 'Upload failed. Please try again.',
    medications: 'Medications',
    medicationsSub: 'Prescribed medications and daily dose tracking',
    addMedication: 'Add medication',
    medName: 'Medication',
    dosage: 'Dosage',
    frequency: 'Frequency',
    instructions: 'Instructions',
    markTaken: 'Mark taken',
    takenToday: 'Taken today',
    noMedications: 'No active medications.',
    prescriptionTitle: 'Prescribe medication',
    stopMed: 'Stop',
    restartMed: 'Re-activate',
    videoConsult: 'Video consultation',
    joinMeeting: 'Join meeting',
    meetingLink: 'Meeting link',
    meetingPlaceholder: 'Paste Google Meet or Zoom link...',
    saveLink: 'Save link',
    exportCalendar: 'Add to calendar',
    exportGoogle: 'Google Calendar',
    exportOutlook: 'Outlook',
    reminderTitle: 'Medication reminder',
    reminderBody: 'You have medications waiting to be taken today.',
  },
  footer: 'RISKWISE AI — Final-year engineering demonstration. All patient data is synthetic.',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export default en;
