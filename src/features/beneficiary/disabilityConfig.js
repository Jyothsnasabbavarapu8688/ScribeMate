import heroCollaboration from '../../assets/hero-collaboration.jpg';
import readingHelp from '../../assets/reading-help.jpg';
import formHelp from '../../assets/form-help.jpg';
import hospitalHelp from '../../assets/hospital-help.jpg';
import {
  PenTool,
  BookOpen,
  FileText,
  Hospital,
  HeartHandshake,
  CalendarClock,
} from 'lucide-react';

export const ASSISTANCE_CATEGORIES = [
  {
    id: 'Exam Writing Assistance',
    legacyAliases: ['Examination Scribe', 'Exam Writing Assistance'],
    title: 'Exam Writing Assistance',
    shortDesc: 'Find someone to write your exam.',
    image: heroCollaboration,
    imageAlt: 'A student dictating calmly while a verified helper writes exam answers at a desk',
    icon: PenTool,
    isExam: true,
  },
  {
    id: 'Reading Assistance',
    legacyAliases: ['Document Reading', 'Reading Assistance'],
    title: 'Reading Assistance',
    shortDesc: 'Get help reading documents.',
    image: readingHelp,
    imageAlt: 'A helper reading a printed book and documents aloud with an elderly person',
    icon: BookOpen,
    isExam: false,
  },
  {
    id: 'Form Filling Assistance',
    legacyAliases: ['Form Filling', 'Form Filling Assistance'],
    title: 'Form Filling Assistance',
    shortDesc: 'Get help completing forms.',
    image: formHelp,
    imageAlt: 'A friendly helper assisting an older adult filling out a paper form at a sunlit table',
    icon: FileText,
    isExam: false,
  },
  {
    id: 'Hospital Assistance',
    legacyAliases: ['Hospital Accompaniment', 'Hospital Assistance'],
    title: 'Hospital Assistance',
    shortDesc: 'Find someone to accompany you.',
    image: hospitalHelp,
    imageAlt: 'A caring helper walking beside a patient with a mobility cane inside a hospital reception',
    icon: Hospital,
    isExam: false,
  },
  {
    id: 'Everyday Assistance',
    legacyAliases: ['Everyday Assistance'],
    title: 'Everyday Assistance',
    shortDesc: 'Trusted support for daily tasks and errands.',
    image: formHelp,
    imageAlt: 'A helper providing calm everyday assistance at home',
    icon: HeartHandshake,
    isExam: false,
  },
  {
    id: 'Recurring Assistance',
    legacyAliases: ['Recurring Assistance'],
    title: 'Recurring Assistance',
    shortDesc: 'Scheduled weekly study reading or repeat visits.',
    image: readingHelp,
    imageAlt: 'A helper providing scheduled weekly reading support',
    icon: CalendarClock,
    isExam: false,
  },
];

export const DISABILITY_CATEGORIES = [
  {
    id: 'blind',
    title: 'Visual Impairment / Blindness',
    shortLabel: 'Blind / Low Vision',
    description:
      'Turns on Voice Command Control, spoken option readouts, and zero-typing option selection.',
    enablesVoiceByDefault: true,
    defaultA11y: ['Slow Clear Reading', 'Verbal Read-Back Before Signature'],
  },
  {
    id: 'handicapped',
    title: 'Physical / Mobility Disability',
    shortLabel: 'Physical / Mobility',
    description:
      'Large tap-only option booking with wheelchair ramp access and gate escort options.',
    enablesVoiceByDefault: false,
    defaultA11y: ['Wheelchair / Ramp Access', 'Escort From Main Gate'],
  },
  {
    id: 'both',
    title: 'Both Visual & Physical Disability',
    shortLabel: 'Visual + Physical',
    description:
      'Turns on full Voice Command Control, spoken guidance, and mobility support options.',
    enablesVoiceByDefault: true,
    defaultA11y: ['Wheelchair / Ramp Access', 'Slow Clear Reading', 'Escort From Main Gate'],
  },
  {
    id: 'other',
    title: 'Elderly / Temporary Injury / Other',
    shortLabel: 'Elderly / Injury Support',
    description:
      'Simple option-based booking for hospital visits, reading, and everyday help.',
    enablesVoiceByDefault: false,
    defaultA11y: ['Slow Clear Reading'],
  },
];

export const TASK_PRESETS_BY_CATEGORY = {
  'Exam Writing Assistance': [
    {
      id: 'exam-sem',
      title: 'University / College Semester Exam',
      description: 'Helper to read questions clearly and write dictated answers.',
      skills: ['Exam Writing', 'Neat Handwriting'],
    },
    {
      id: 'exam-comp',
      title: 'Competitive / Entrance Examination',
      description: 'Verified helper for objective or descriptive competitive exams.',
      skills: ['Exam Writing', 'Clear Dictation'],
    },
    {
      id: 'exam-stem',
      title: 'Mathematics / Science / Accounting Exam',
      description: 'Helper comfortable reading equations, tables, and balance sheets.',
      skills: ['Exam Writing', 'STEM Notation'],
    },
  ],
  'Reading Assistance': [
    {
      id: 'doc-study',
      title: 'Textbooks & Study Notes Reading',
      description: 'Clear, paced reading of printed books or study notes.',
      skills: ['Reading Assistance'],
    },
    {
      id: 'doc-bank',
      title: 'Bank, Legal or Government Notice',
      description: 'Confidential reading of official letters or bank notices.',
      skills: ['Reading Assistance', 'Confidential Support'],
    },
    {
      id: 'doc-med',
      title: 'Medical Report & Prescription Reading',
      description: 'Careful reading of prescriptions, lab reports, and care notes.',
      skills: ['Reading Assistance'],
    },
  ],
  'Form Filling Assistance': [
    {
      id: 'form-scholarship',
      title: 'Scholarship / College Admission Form',
      description: 'Accurate filling of admission or scholarship forms with read-back.',
      skills: ['Form Filling'],
    },
    {
      id: 'form-govt',
      title: 'Government / Pension / ID Renewal Form',
      description: 'Help completing pension, UDID, or welfare paperwork.',
      skills: ['Form Filling'],
    },
    {
      id: 'form-bank',
      title: 'Banking / KYC / Insurance Form',
      description: 'Support filling physical bank or KYC forms carefully.',
      skills: ['Form Filling'],
    },
  ],
  'Hospital Assistance': [
    {
      id: 'hosp-opd',
      title: 'Outpatient (OPD) Doctor Visit',
      description: 'Accompaniment from hospital gate to doctor room and pharmacy.',
      skills: ['Hospital Assistance'],
    },
    {
      id: 'hosp-lab',
      title: 'Diagnostic Tests / Eye Checkup',
      description: 'Guided navigation between test counters and reading instructions.',
      skills: ['Hospital Assistance'],
    },
  ],
  'Everyday Assistance': [
    {
      id: 'day-errands',
      title: 'Essential Shopping / Pharmacy Pickup',
      description: 'Friendly help for essential errands, reading labels, and billing.',
      skills: ['Everyday Assistance'],
    },
    {
      id: 'day-walk',
      title: 'Guided Mobility & Local Visit',
      description: 'Respectful mobility guidance for elderly or injured individuals.',
      skills: ['Everyday Assistance'],
    },
  ],
  'Recurring Assistance': [
    {
      id: 'rec-study',
      title: 'Weekly Study Reading Sessions',
      description: 'Scheduled weekly reading support across your semester.',
      skills: ['Recurring Assistance', 'Reading Assistance'],
    },
    {
      id: 'rec-hosp',
      title: 'Recurring Therapy / Checkup Visits',
      description: 'Planned repeat accompaniment for scheduled clinic visits.',
      skills: ['Recurring Assistance', 'Hospital Assistance'],
    },
  ],
};

export const TIME_SLOT_OPTIONS = ['09:00 AM', '11:30 AM', '02:30 PM', '05:00 PM'];
export const DURATION_OPTIONS = [1, 2, 3, 4];
export const VENUE_OPTIONS = [
  'College / Examination Center',
  'City Hospital / Clinic',
  'Public Library Reading Room',
  'Home / Neighborhood Center',
  'Online / Phone Reading',
];
export const ACCESSIBILITY_OPTION_CHIPS = [
  'Extra Compensatory Time',
  'Quiet Seating Room',
  'Wheelchair / Ramp Access',
  'Slow Clear Reading',
  'Escort From Main Gate',
  'Verbal Read-Back Before Signature',
];

export const EXAM_AUTHORITY_OPTIONS = [
  'State University Examination Board',
  'National Public Examination Board',
  'Autonomous College Exam Cell',
  'Public Recruitment Commission',
];

export const EXAM_NAME_OPTIONS = [
  'Undergraduate Semester Examination',
  'Postgraduate Semester Examination',
  'Competitive / Recruitment Examination',
];

export const EXAM_SUBJECT_OPTIONS = [
  'Arts, Commerce & Management',
  'Science & Mathematics',
  'Computer Science & Engineering',
];

export const EXAM_QUALIFICATION_OPTIONS = [
  'One academic level below candidate',
  'Non-same-subject graduate',
  'Any verified helper',
];
