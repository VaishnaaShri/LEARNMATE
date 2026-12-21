import type {
  AccessibilityPreferences,
  LearnerProgressSummary,
  Lesson,
  LocalizedText,
  MisconceptionDiagnosis,
  Question,
  StudyDocument,
  TeachingMethod,
  TopicId,
} from '../types/learnmate';

export const DEFAULT_ACCESSIBILITY_PREFERENCES: AccessibilityPreferences = {
  contrastMode: 'standard',
  textScale: 1,
  lineSpacing: 'standard',
  preferredLanguage: 'en',
  underlineLinks: false,
  reducedMotion: false,
  autoReadOnChange: false,
  speechRate: 1,
  keyboardHintsVisible: true,
};

export const TEACHING_METHOD_LABELS: Record<TeachingMethod, LocalizedText> = {
  analogy: {
    en: 'Everyday Analogy',
    ta: 'அன்றாட ஒப்பீடு',
  },
  'step-by-step': {
    en: 'Step-by-Step Arithmetic',
    ta: 'படிப்படியான கணக்கீடு',
  },
  'formula-first': {
    en: 'Formula-First Derivation',
    ta: 'சூத்திரம் முதலில்',
  },
  'tactile-spatial': {
    en: 'Tactile & Spatial Walkthrough',
    ta: 'தொட்டுணர் மற்றும் இடம் சார்ந்த விளக்கம்',
  },
};

export const TOPIC_ORDER: TopicId[] = ['ohms-law', 'series-circuits', 'parallel-circuits'];

export const CORE_LEARNING_FLOW: Array<{
  id: string;
  label: LocalizedText;
  screen: 'materials' | 'learn' | 'assess' | 'adapt' | 'progress';
}> = [
  {
    id: 'upload',
    label: { en: 'Upload material', ta: 'பாடப் பொருள் பதிவேற்றம்' },
    screen: 'materials',
  },
  {
    id: 'understand',
    label: { en: 'Understand content', ta: 'உள்ளடக்க புரிதல்' },
    screen: 'materials',
  },
  {
    id: 'learn',
    label: { en: 'Learn', ta: 'கற்றல்' },
    screen: 'learn',
  },
  {
    id: 'assess',
    label: { en: 'Assess', ta: 'மதிப்பீடு' },
    screen: 'assess',
  },
  {
    id: 'diagnose',
    label: { en: 'Diagnose misconceptions', ta: 'தவறான புரிதல்களை கண்டறிதல்' },
    screen: 'adapt',
  },
  {
    id: 'adapt',
    label: { en: 'Adapt explanation', ta: 'விளக்கத்தை மாற்றுதல்' },
    screen: 'adapt',
  },
  {
    id: 'reassess',
    label: { en: 'Reassess', ta: 'மறுமதிப்பீடு' },
    screen: 'adapt',
  },
  {
    id: 'track',
    label: { en: 'Track progress', ta: 'முன்னேற்ற கண்காணிப்பு' },
    screen: 'progress',
  },
];

export const DEMO_DOCUMENTS: StudyDocument[] = [
  {
    id: 'doc-eee-101-ch2',
    title: 'Basic Electrical Engineering — Unit 1: DC Circuits',
    fileName: 'BEE_Unit1_DC_Circuits.pdf',
    kind: 'pdf',
    mimeType: 'application/pdf',
    sizeBytes: 2480120,
    topicId: 'ohms-law',
    uploadedAt: '2026-12-12',
    pageCount: 18,
    status: 'demo-reference',
    sourceSummary: {
      en: 'Demonstration reference PDF covering voltage, current, resistance, and Ohm’s Law triangle examples (pages 4–9).',
      ta: 'மின்னழுத்தம், மின்னோட்டம், மின்தடை மற்றும் ஓம் விதி முக்கோண எடுத்துக்காட்டுகளைக் கொண்ட மாதிரி PDF குறிப்பு (பக்கங்கள் 4–9).',
    },
    isDemoRecord: true,
  },
  {
    id: 'doc-series-notes',
    title: 'Lecture Board Photo — Series Resistors Derivation',
    fileName: 'board_series_resistors_04.jpg',
    kind: 'photo',
    mimeType: 'image/jpeg',
    sizeBytes: 942180,
    topicId: 'series-circuits',
    uploadedAt: '2026-12-15',
    pageCount: 1,
    status: 'demo-reference',
    altText:
      'Classroom whiteboard photograph showing a 12 volt battery connected in a single closed loop through resistor R1 (4 ohms) and resistor R2 (8 ohms), with current I = 1 ampere labeled along the wire.',
    sourceSummary: {
      en: 'Demonstration whiteboard photograph with structured alt text describing series loop layout and voltage division.',
      ta: 'தொடர் சுற்று அமைப்பையும் மின்னழுத்த பகிர்வையும் விவரிக்கும் மாற்று உரையுடன் கூடிய மாதிரி பலகைப் புகைப்படம்.',
    },
    isDemoRecord: true,
  },
  {
    id: 'doc-parallel-handout',
    title: 'Lab Manual Excerpt — Parallel Branch Measurements',
    fileName: 'EEE_Lab_Parallel_Branches.pdf',
    kind: 'pdf',
    mimeType: 'application/pdf',
    sizeBytes: 1560320,
    topicId: 'parallel-circuits',
    uploadedAt: '2026-12-17',
    pageCount: 6,
    status: 'demo-reference',
    sourceSummary: {
      en: 'Demonstration laboratory sheet detailing current splitting across two and three parallel resistors with ammeter placement.',
      ta: 'இரண்டு மற்றும் மூன்று இணை மின்தடையங்களில் மின்னோட்டம் பிரிவது மற்றும் அம்மீட்டர் இணைப்பை விளக்கும் மாதிரி ஆய்வகக் கையேடு.',
    },
    isDemoRecord: true,
  },
];

export const DEMO_LESSONS: Record<TopicId, Lesson> = {
  'ohms-law': {
    id: 'lesson-ohms-law',
    topicId: 'ohms-law',
    title: {
      en: 'Ohm’s Law',
      ta: 'ஓம் விதி',
    },
    subtitle: {
      en: 'Relationship between Voltage (V), Current (I), and Resistance (R)',
      ta: 'மின்னழுத்தம் (V), மின்னோட்டம் (I) மற்றும் மின்தடை (R) ஆகியவற்றிற்கு இடையிலான தொடர்பு',
    },
    estimatedMinutes: 12,
    coreEquation: 'V = I × R',
    summary: {
      en: 'In a metallic conductor at constant temperature, electrical current is directly proportional to the applied voltage and inversely proportional to resistance.',
      ta: 'மாறாத வெப்பநிலையில் உள்ள உலோகக் கடத்தியில், மின்னோட்டம் வழங்கப்படும் மின்னழுத்தத்திற்கு நேர் விகிதத்திலும், மின்தடைக்கு எதிர் விகிதத்திலும் இருக்கும்.',
    },
    sections: [
      {
        id: 'ohm-s1',
        order: 1,
        heading: {
          en: '1. The Three Electrical Quantities',
          ta: '1. மூன்று அடிப்படை மின் அளவுகள்',
        },
        simplifiedNote: {
          en: 'Voltage (V, measured in volts) pushes electric charge around a loop. Current (I, measured in amperes) counts how much charge flows each second. Resistance (R, measured in ohms) measures how strongly a component opposes that flow.',
          ta: 'மின்னழுத்தம் (V, வோல்ட்) மின்னூட்டத்தை சுற்றில் தள்ளும் விசையாகும். மின்னோட்டம் (I, ஆம்பியர்) ஒரு வினாடிக்கு பாயும் மின்னூட்ட அளவாகும். மின்தடை (R, ஓம்) அந்த ஓட்டத்தை எதிர்க்கும் அளவாகும்.',
        },
        keyFormula: '1 A = 1 V / 1 Ω',
        formulaReading: {
          en: 'One ampere equals one volt divided by one ohm.',
          ta: 'ஒரு ஆம்பியர் என்பது ஒரு வோல்ட்டை ஒரு ஓம்-ஆல் வகுப்பதற்கு சமம்.',
        },
        takeaway: {
          en: 'Always confirm units before calculating: convert milliamperes (mA) to amperes and kilohms (kΩ) to ohms.',
          ta: 'கணக்கிடுவதற்கு முன் அலகுகளை எப்போதும் சரிபார்க்கவும்: மில்லி ஆம்பியரை ஆம்பியராகவும், கிலோ ஓமை ஓமாகவும் மாற்றவும்.',
        },
        sourceRefIds: ['ref-ohm-1'],
      },
      {
        id: 'ohm-s2',
        order: 2,
        heading: {
          en: '2. Rearranging the Formula Safely',
          ta: '2. சூத்திரத்தை எளிதாக மாற்றி எழுதுதல்',
        },
        simplifiedNote: {
          en: 'Keep the core relation V = I × R as your anchor. To find current, divide voltage by resistance: I = V / R. To find resistance, divide voltage by current: R = V / I. Voltage always sits in the numerator when dividing.',
          ta: 'V = I × R என்பதை முக்கிய அடிப்படையாகக் கொள்ளுங்கள். மின்னோட்டம் காண I = V / R என்றும், மின்தடை காண R = V / I என்றும் எழுதுங்கள். வகுக்கும்போது மின்னழுத்தம் (V) எப்போதும் மேலே (தொகுதியில்) இருக்கும்.',
        },
        keyFormula: 'V = I × R   |   I = V / R   |   R = V / I',
        formulaReading: {
          en: 'Voltage equals current times resistance. Current equals voltage divided by resistance. Resistance equals voltage divided by current.',
          ta: 'மின்னழுத்தம் சமம் மின்னோட்டம் பெருக்கல் மின்தடை. மின்னோட்டம் சமம் மின்னழுத்தம் வகுத்தல் மின்தடை. மின்தடை சமம் மின்னழுத்தம் வகுத்தல் மின்னோட்டம்.',
        },
        takeaway: {
          en: 'Higher voltage increases current when resistance stays fixed. Higher resistance reduces current when voltage stays fixed.',
          ta: 'மின்தடை மாறாமல் இருக்கும்போது மின்னழுத்தம் உயர்ந்தால் மின்னோட்டம் உயரும். மின்னழுத்தம் மாறாமல் இருக்கும்போது மின்தடை உயர்ந்தால் மின்னோட்டம் குறையும்.',
        },
        sourceRefIds: ['ref-ohm-1', 'ref-ohm-2'],
      },
      {
        id: 'ohm-s3',
        order: 3,
        heading: {
          en: '3. Worked Numerical Example',
          ta: '3. தீர்க்கப்பட்ட கணக்கு எடுத்துக்காட்டு',
        },
        simplifiedNote: {
          en: 'Suppose a 12 V battery connects across a 6 Ω resistor. Step 1: Identify given values (V = 12 V, R = 6 Ω). Step 2: Select I = V / R. Step 3: Compute I = 12 / 6 = 2 A. Double-check by multiplying back: 2 A × 6 Ω = 12 V.',
          ta: 'ஒரு 12 V மின்கலம் 6 Ω மின்தடையுடன் இணைக்கப்பட்டுள்ளது எனக் கொள்வோம். படி 1: கொடுக்கப்பட்ட மதிப்புகள் V = 12 V, R = 6 Ω. படி 2: சூத்திரம் I = V / R. படி 3: I = 12 / 6 = 2 A. சரிபார்ப்பு: 2 A × 6 Ω = 12 V.',
        },
        keyFormula: 'I = 12 V / 6 Ω = 2 A',
        formulaReading: {
          en: 'Current equals twelve volts divided by six ohms, which equals two amperes.',
          ta: 'மின்னோட்டம் சமம் பன்னிரண்டு வோல்ட் வகுத்தல் ஆறு ஓம், சமம் இரண்டு ஆம்பியர்.',
        },
        takeaway: {
          en: 'Multiplying your answer back into V = I × R catches swapped numerator mistakes immediately.',
          ta: 'கிடைத்த விடையை V = I × R இல் திருப்பி பெருக்கிப் பார்ப்பதன் மூலம் தவறுகளை உடனடியாகக் கண்டறியலாம்.',
        },
        sourceRefIds: ['ref-ohm-2'],
      },
    ],
    sourceReferences: [
      {
        id: 'ref-ohm-1',
        documentId: 'doc-eee-101-ch2',
        documentTitle: 'Basic Electrical Engineering — Unit 1: DC Circuits',
        location: 'Pages 4–5, Section 1.2',
        excerpt: {
          en: 'Definition of Ohm’s Law, SI units (V, A, Ω), and linear V-I graph assumption at constant temperature.',
          ta: 'ஓம் விதியின் வரையறை, SI அலகுகள் (V, A, Ω), மற்றும் மாறாத வெப்பநிலையில் நேரியல் V-I வரைபடக் கருதுகோள்.',
        },
      },
      {
        id: 'ref-ohm-2',
        documentId: 'doc-eee-101-ch2',
        documentTitle: 'Basic Electrical Engineering — Unit 1: DC Circuits',
        location: 'Pages 6–8, Worked Examples 1.1–1.4',
        excerpt: {
          en: 'Stepwise unit conversion from mA to A and rearranging V = I × R with verification checks.',
          ta: 'mA இலிருந்து A க்கு அலகு மாற்றம் மற்றும் சரிபார்ப்புப் படிகளுடன் V = I × R மாற்றி எழுதுதல்.',
        },
      },
    ],
    spatialWalkthrough: [
      {
        id: 'ohm-n1',
        label: 'DC Source (V)',
        position: { en: 'Left vertical branch', ta: 'இடது செங்குத்துப் பாதை' },
        role: { en: 'Supplies voltage V with positive terminal at the top.', ta: 'மேலே நேர்மறை முனையுடன் மின்னழுத்தம் V வழங்குகிறது.' },
        connection: { en: 'Top wire leads right to the resistor.', ta: 'மேல் கம்பி வலதுபுறம் மின்தடையுடன் இணைகிறது.' },
      },
      {
        id: 'ohm-n2',
        label: 'Top Wire Path',
        position: { en: 'Upper horizontal edge', ta: 'மேல் கிடைமட்ட விளிம்பு' },
        role: { en: 'Carries conventional current I clockwise from left to right.', ta: 'இடமிருந்து வலமாக மின்னோட்டம் I கடிகாரத் திசையில் பாய்கிறது.' },
        connection: { en: 'Joins source positive terminal to resistor top terminal.', ta: 'மூலத்தின் நேர்மறை முனையையும் மின்தடையின் மேல் முனையையும் இணைக்கிறது.' },
      },
      {
        id: 'ohm-n3',
        label: 'Load Resistor (R)',
        position: { en: 'Right vertical branch', ta: 'வலது செங்குத்துப் பாதை' },
        role: { en: 'Opposes current flow with resistance R and drops voltage V.', ta: 'மின்தடை R உடன் மின்னோட்டத்தை எதிர்த்து மின்னழுத்தம் V ஐ குறைக்கிறது.' },
        connection: { en: 'Bottom terminal returns to the bottom wire.', ta: 'கீழ் முனை கீழ் கம்பியுடன் இணைகிறது.' },
      },
      {
        id: 'ohm-n4',
        label: 'Return Path',
        position: { en: 'Lower horizontal edge', ta: 'கீழ் கிடைமட்ட விளிம்பு' },
        role: { en: 'Completes the closed loop back to the negative terminal.', ta: 'எதிர்மறை முனையத்திற்கு திரும்பி மூடிய சுற்றை நிறைவு செய்கிறது.' },
        connection: { en: 'Connects bottom of resistor to bottom of DC source.', ta: 'மின்தடையின் கீழ் முனையையும் மூலத்தின் கீழ் முனையையும் இணைக்கிறது.' },
      },
    ],
    isDemoRecord: true,
  },

  'series-circuits': {
    id: 'lesson-series-circuits',
    topicId: 'series-circuits',
    title: {
      en: 'Series Circuits',
      ta: 'தொடர் சுற்றுகள்',
    },
    subtitle: {
      en: 'One single path: shared current and additive resistance',
      ta: 'ஒரே பாதை: சமமான மின்னோட்டம் மற்றும் கூடும் மின்தடை',
    },
    estimatedMinutes: 14,
    coreEquation: 'R_total = R₁ + R₂ + ... + Rₙ',
    summary: {
      en: 'In a series circuit, every component connects end-to-end along one unbroken loop. The same current flows through every resistor, while the supply voltage splits across them.',
      ta: 'தொடர் சுற்றில் அனைத்து உறுப்புகளும் ஒரே உடையாத பாதையில் ஒன்றன்பின் ஒன்றாக இணைக்கப்படுகின்றன. ஒவ்வொரு மின்தடையிலும் ஒரே மின்னோட்டம் பாயும்; ஆனால் மின்னழுத்தம் அவற்றுக்கிடையே பிரியும்.',
    },
    sections: [
      {
        id: 'ser-s1',
        order: 1,
        heading: {
          en: '1. Single-Path Rule for Current',
          ta: '1. மின்னோட்டத்திற்கான ஒற்றைப் பாதை விதி',
        },
        simplifiedNote: {
          en: 'Because there are no branches or junctions, electric charge has only one route. Therefore, current entering R1 equals current leaving R1 and passing through R2.',
          ta: 'கிளைகளோ சந்திப்புகளோ இல்லாததால், மின்னூட்டம் செல்ல ஒரே வழிதான் உள்ளது. எனவே R1 வழியாக செல்லும் மின்னோட்டமும் R2 வழியாக செல்லும் மின்னோட்டமும் சமம்.',
        },
        keyFormula: 'I_total = I₁ = I₂ = Iₙ',
        formulaReading: {
          en: 'Total current equals current one equals current two.',
          ta: 'மொத்த மின்னோட்டம் சமம் முதல் மின்னோட்டம் சமம் இரண்டாவது மின்னோட்டம்.',
        },
        takeaway: {
          en: 'If one component opens or disconnects in a series loop, the entire circuit stops carrying current.',
          ta: 'தொடர் சுற்றில் ஒரு உறுப்பு துண்டிக்கப்பட்டாலும், முழு சுற்றிலும் மின்னோட்டம் நின்றுவிடும்.',
        },
        sourceRefIds: ['ref-ser-1'],
      },
      {
        id: 'ser-s2',
        order: 2,
        heading: {
          en: '2. Total Resistance Adds Directly',
          ta: '2. மொத்த மின்தடை நேரடியாகக் கூடும்',
        },
        simplifiedNote: {
          en: 'Every extra resistor placed in line adds another obstacle along the single path. Add their resistance values directly to get the equivalent resistance.',
          ta: 'ஒரே பாதையில் சேர்க்கப்படும் ஒவ்வொரு கூடுதல் மின்தடையும் தடையை அதிகரிக்கும். மொத்த மின்தடையைக் காண அனைத்து மின்தடை மதிப்புகளையும் நேரடியாகக் கூட்டவும்.',
        },
        keyFormula: 'R_total = R₁ + R₂',
        formulaReading: {
          en: 'Total resistance equals R one plus R two.',
          ta: 'மொத்த மின்தடை சமம் R ஒன்று கூட்டல் R இரண்டு.',
        },
        takeaway: {
          en: 'The total resistance in series is always larger than the largest individual resistor.',
          ta: 'தொடர் சுற்றில் மொத்த மின்தடை எப்போதும் தனிப்பட்ட மிகப்பெரிய மின்தடையை விட அதிகமாக இருக்கும்.',
        },
        sourceRefIds: ['ref-ser-1'],
      },
      {
        id: 'ser-s3',
        order: 3,
        heading: {
          en: '3. Voltage Division Across Resistors',
          ta: '3. மின்தடையங்களில் மின்னழுத்தப் பகிர்வு',
        },
        simplifiedNote: {
          en: 'With a 12 V source, R1 = 4 Ω, and R2 = 8 Ω: total resistance is 12 Ω, so current is I = 12 / 12 = 1 A. Voltage across R1 is V1 = 1 × 4 = 4 V. Voltage across R2 is V2 = 1 × 8 = 8 V. Notice 4 V + 8 V = 12 V.',
          ta: '12 V மூலம், R1 = 4 Ω மற்றும் R2 = 8 Ω எனில்: மொத்த மின்தடை 12 Ω, எனவே மின்னோட்டம் I = 12 / 12 = 1 A. R1 குறுக்கே V1 = 1 × 4 = 4 V. R2 குறுக்கே V2 = 1 × 8 = 8 V. கூட்டுத்தொகை 4 V + 8 V = 12 V.',
        },
        keyFormula: 'V_total = V₁ + V₂',
        formulaReading: {
          en: 'Total voltage equals voltage drop one plus voltage drop two.',
          ta: 'மொத்த மின்னழுத்தம் சமம் V ஒன்று கூட்டல் V இரண்டு.',
        },
        takeaway: {
          en: 'The larger resistor takes the larger share of the supply voltage.',
          ta: 'பெரிய மின்தடை கொண்ட உறுப்பு அதிக மின்னழுத்தப் பங்கை எடுத்துக்கொள்ளும்.',
        },
        sourceRefIds: ['ref-ser-2'],
      },
    ],
    sourceReferences: [
      {
        id: 'ref-ser-1',
        documentId: 'doc-series-notes',
        documentTitle: 'Lecture Board Photo — Series Resistors Derivation',
        location: 'Whiteboard Photo, Single Loop Diagram',
        excerpt: {
          en: 'Annotated board showing 12 V source, R1 = 4 Ω, R2 = 8 Ω, and shared current I = 1 A.',
          ta: '12 V மூலம், R1 = 4 Ω, R2 = 8 Ω மற்றும் சம மின்னோட்டம் I = 1 A ஆகியவற்றைக் காட்டும் பலகைப் படம்.',
        },
      },
      {
        id: 'ref-ser-2',
        documentId: 'doc-eee-101-ch2',
        documentTitle: 'Basic Electrical Engineering — Unit 1: DC Circuits',
        location: 'Pages 10–12, Voltage Divider Rule',
        excerpt: {
          en: 'Proof that sum of branch voltage drops equals the DC supply voltage in a closed series loop.',
          ta: 'மூடிய தொடர் சுற்றில் மின்னழுத்த வீழ்ச்சிகளின் கூட்டுத்தொகை மூல மின்னழுத்தத்திற்குச் சமம் என்பதற்கான நிரூபணம்.',
        },
      },
    ],
    spatialWalkthrough: [
      {
        id: 'ser-n1',
        label: 'DC Source (V)',
        position: { en: 'Left vertical edge', ta: 'இடது செங்குத்து விளிம்பு' },
        role: { en: 'Drives total current I clockwise around the single loop.', ta: 'ஒற்றை சுற்றில் மொத்த மின்னோட்டம் I ஐ கடிகாரத் திசையில் இயக்குகிறது.' },
        connection: { en: 'Connects upward to top horizontal wire.', ta: 'மேல் கிடைமட்ட கம்பியுடன் இணைகிறது.' },
      },
      {
        id: 'ser-n2',
        label: 'Resistor R₁',
        position: { en: 'Upper horizontal edge, left half', ta: 'மேல் கிடைமட்ட விளிம்பு, இடது பாதி' },
        role: { en: 'Drops partial voltage V₁ = I × R₁.', ta: 'மின்னழுத்த வீழ்ச்சி V₁ = I × R₁ ஏற்படுத்துகிறது.' },
        connection: { en: 'Right end connects directly to left end of R₂ with no branch.', ta: 'வலது முனை எந்தக் கிளையும் இன்றி R₂ இன் இடது முனையுடன் இணைகிறது.' },
      },
      {
        id: 'ser-n3',
        label: 'Resistor R₂',
        position: { en: 'Upper horizontal edge, right half', ta: 'மேல் கிடைமட்ட விளிம்பு, வலது பாதி' },
        role: { en: 'Drops remaining voltage V₂ = I × R₂.', ta: 'மீதமுள்ள மின்னழுத்தம் V₂ = I × R₂ வீழ்ச்சி ஏற்படுத்துகிறது.' },
        connection: { en: 'Right end turns downward to return wire.', ta: 'வலது முனை கீழ்நோக்கி திரும்பும் கம்பியுடன் இணைகிறது.' },
      },
      {
        id: 'ser-n4',
        label: 'Return Loop',
        position: { en: 'Right and bottom edges', ta: 'வலது மற்றும் கீழ் விளிம்புகள்' },
        role: { en: 'Returns unchanged current I back to the source.', ta: 'மாறாத மின்னோட்டம் I ஐ மூலத்திற்குத் திருப்பி அனுப்புகிறது.' },
        connection: { en: 'Closes the single series path.', ta: 'ஒற்றைத் தொடர் பாதையை மூடுகிறது.' },
      },
    ],
    isDemoRecord: true,
  },

  'parallel-circuits': {
    id: 'lesson-parallel-circuits',
    topicId: 'parallel-circuits',
    title: {
      en: 'Parallel Circuits',
      ta: 'இணை சுற்றுகள்',
    },
    subtitle: {
      en: 'Multiple independent branches: shared voltage and split current',
      ta: 'பல சுயாதீன கிளைகள்: சமமான மின்னழுத்தம் மற்றும் பிரியும் மின்னோட்டம்',
    },
    estimatedMinutes: 15,
    coreEquation: '1 / R_total = 1 / R₁ + 1 / R₂',
    summary: {
      en: 'In a parallel circuit, every resistor connects directly across the same pair of supply nodes. Each branch receives full supply voltage, while total current equals the sum of all branch currents.',
      ta: 'இணை சுற்றில் ஒவ்வொரு மின்தடையும் ஒரே இரு மூல முனைகளுக்கிடையே நேரடியாக இணைக்கப்படுகிறது. ஒவ்வொரு கிளையும் முழு மின்னழுத்தத்தைப் பெறும்; மொத்த மின்னோட்டம் அனைத்து கிளை மின்னோட்டங்களின் கூட்டுத்தொகையாகும்.',
    },
    sections: [
      {
        id: 'par-s1',
        order: 1,
        heading: {
          en: '1. Same Voltage Across Every Branch',
          ta: '1. ஒவ்வொரு கிளையிலும் ஒரே மின்னழுத்தம்',
        },
        simplifiedNote: {
          en: 'Because the top of R1 and top of R2 share the same node, and their bottoms share the return node, both branches experience the exact same voltage V.',
          ta: 'R1 மற்றும் R2 ஆகியவற்றின் மேல் முனைகள் ஒரே சந்திப்பிலும், கீழ் முனைகள் ஒரே திரும்பும் சந்திப்பிலும் இணைக்கப்பட்டுள்ளதால் இரண்டிலும் ஒரே மின்னழுத்தம் V இருக்கும்.',
        },
        keyFormula: 'V_total = V₁ = V₂',
        formulaReading: {
          en: 'Total voltage equals voltage across branch one equals voltage across branch two.',
          ta: 'மொத்த மின்னழுத்தம் சமம் கிளை ஒன்று மின்னழுத்தம் சமம் கிளை இரண்டு மின்னழுத்தம்.',
        },
        takeaway: {
          en: 'Household appliances are wired in parallel so each device receives full voltage independently.',
          ta: 'ஒவ்வொரு சாதனமும் முழு மின்னழுத்தத்தைப் பெற வீட்டு மின்சாதனங்கள் இணை முறையில் இணைக்கப்படுகின்றன.',
        },
        sourceRefIds: ['ref-par-1'],
      },
      {
        id: 'par-s2',
        order: 2,
        heading: {
          en: '2. Current Splits Between Branches',
          ta: '2. மின்னோட்டம் கிளைகளுக்கிடையே பிரியும்',
        },
        simplifiedNote: {
          en: 'The branch with lower resistance carries more current. Total current leaving the battery equals the sum of individual branch currents: I_total = I1 + I2.',
          ta: 'குறைந்த மின்தடை கொண்ட கிளையில் அதிக மின்னோட்டம் பாயும். மின்கலத்திலிருந்து வெளியேறும் மொத்த மின்னோட்டம் அனைத்து கிளை மின்னோட்டங்களின் கூட்டுத்தொகைக்குச் சமம்.',
        },
        keyFormula: 'I_total = I₁ + I₂   where   I₁ = V / R₁, I₂ = V / R₂',
        formulaReading: {
          en: 'Total current equals branch one current plus branch two current.',
          ta: 'மொத்த மின்னோட்டம் சமம் கிளை ஒன்று மின்னோட்டம் கூட்டல் கிளை இரண்டு மின்னோட்டம்.',
        },
        takeaway: {
          en: 'You can often solve parallel circuits faster by calculating each branch current first and then adding them.',
          ta: 'ஒவ்வொரு கிளை மின்னோட்டத்தையும் தனித்தனியாகக் கணக்கிட்டு கூட்டுவதன் மூலம் இணை சுற்றுகளை எளிதாகத் தீர்க்கலாம்.',
        },
        sourceRefIds: ['ref-par-1'],
      },
      {
        id: 'par-s3',
        order: 3,
        heading: {
          en: '3. Why Total Resistance Gets Smaller',
          ta: '3. மொத்த மின்தடை ஏன் குறைகிறது',
        },
        simplifiedNote: {
          en: 'Adding a parallel branch opens an extra pathway for charge, making total current easier to flow. For two 6 Ω resistors in parallel: 1/R_total = 1/6 + 1/6 = 2/6, so R_total = 3 Ω (remember to take the reciprocal at the end!).',
          ta: 'ஒரு இணை கிளையைச் சேர்ப்பது மின்னூட்டத்திற்கு கூடுதல் பாதையை உருவாக்குகிறது. இரண்டு 6 Ω மின்தடைகள் இணைப்பில் இருந்தால்: 1/R_total = 1/6 + 1/6 = 2/6, எனவே R_total = 3 Ω (இறுதியில் தலைகீழாக மாற்ற மறக்காதீர்கள்!).',
        },
        keyFormula: 'R_total = (R₁ × R₂) / (R₁ + R₂)',
        formulaReading: {
          en: 'For two resistors in parallel, total resistance equals their product divided by their sum.',
          ta: 'இரண்டு மின்தடைகளுக்கு மொத்த மின்தடை அவற்றின் பெருக்கல் வகுத்தல் அவற்றின் கூட்டுத்தொகை.',
        },
        takeaway: {
          en: 'Equivalent parallel resistance is always smaller than the smallest individual branch resistor.',
          ta: 'இணை சுற்றின் மொத்த மின்தடை எப்போதும் மிகச்சிறிய தனிப்பட்ட கிளை மின்தடையை விட குறைவாக இருக்கும்.',
        },
        sourceRefIds: ['ref-par-1'],
      },
    ],
    sourceReferences: [
      {
        id: 'ref-par-1',
        documentId: 'doc-parallel-handout',
        documentTitle: 'Lab Manual Excerpt — Parallel Branch Measurements',
        location: 'Pages 2–4, Experiment 3',
        excerpt: {
          en: 'Ammeter measurements comparing individual branch currents and combined source current.',
          ta: 'தனிப்பட்ட கிளை மின்னோட்டங்களையும் மொத்த மூல மின்னோட்டத்தையும் ஒப்பிடும் அம்மீட்டர் அளவீடுகள்.',
        },
      },
    ],
    spatialWalkthrough: [
      {
        id: 'par-n1',
        label: 'DC Source (V)',
        position: { en: 'Left vertical column', ta: 'இடது செங்குத்து நெடுவரிசை' },
        role: { en: 'Maintains constant voltage V between top rail and bottom rail.', ta: 'மேல் மற்றும் கீழ் தண்டவாளங்களுக்கிடையே நிலையான மின்னழுத்தம் V ஐ பராமரிக்கிறது.' },
        connection: { en: 'Feeds both branches at the top junction node.', ta: 'மேல் சந்திப்பு முனையில் இரு கிளைகளுக்கும் மின்சாரம் வழங்குகிறது.' },
      },
      {
        id: 'par-n2',
        label: 'Branch 1 (R₁)',
        position: { en: 'Middle vertical column', ta: 'நடு செங்குத்து நெடுவரிசை' },
        role: { en: 'Carries independent current I₁ = V / R₁ downward.', ta: 'I₁ = V / R₁ மின்னோட்டத்தை கீழ்நோக்கி சுமந்து செல்கிறது.' },
        connection: { en: 'Joins top rail directly to bottom rail.', ta: 'மேல் கம்பியையும் கீழ் கம்பியையும் நேரடியாக இணைக்கிறது.' },
      },
      {
        id: 'par-n3',
        label: 'Branch 2 (R₂)',
        position: { en: 'Right vertical column', ta: 'வலது செங்குத்து நெடுவரிசை' },
        role: { en: 'Carries independent current I₂ = V / R₂ downward.', ta: 'I₂ = V / R₂ மின்னோட்டத்தை கீழ்நோக்கி சுமந்து செல்கிறது.' },
        connection: { en: 'Also spans the full voltage between top and bottom rails.', ta: 'மேல் மற்றும் கீழ் கம்பிகளுக்கிடையே முழு மின்னழுத்தத்தையும் பெறுகிறது.' },
      },
      {
        id: 'par-n4',
        label: 'Rejoining Node',
        position: { en: 'Bottom junction returning left', ta: 'இடதுபுறம் திரும்பும் கீழ் சந்திப்பு' },
        role: { en: 'Combines I₁ and I₂ back into total current I_total.', ta: 'I₁ மற்றும் I₂ ஐ இணைத்து மீண்டும் மொத்த மின்னோட்டம் I_total ஆக மாற்றுகிறது.' },
        connection: { en: 'Returns to negative terminal of DC source.', ta: 'DC மூலத்தின் எதிர்மறை முனையத்திற்குத் திரும்புகிறது.' },
      },
    ],
    isDemoRecord: true,
  },
};

export const DEMO_QUESTIONS: Question[] = [
  // Ohm's Law
  {
    id: 'q-ohm-basic-1',
    topicId: 'ohms-law',
    difficulty: 'basic',
    prompt: {
      en: 'A resistor of 5 Ω carries a current of 2 A. What is the voltage across the resistor?',
      ta: '5 Ω மின்தடையில் 2 A மின்னோட்டம் பாய்கிறது எனில், அதன் குறுக்கே உள்ள மின்னழுத்தம் என்ன?',
    },
    options: [
      { id: 'a', label: { en: '2.5 V', ta: '2.5 V' } },
      { id: 'b', label: { en: '7 V', ta: '7 V' } },
      { id: 'c', label: { en: '10 V', ta: '10 V' } },
      { id: 'd', label: { en: '0.4 V', ta: '0.4 V' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Using V = I × R, multiply 2 A by 5 Ω to get 10 V.',
      ta: 'V = I × R சூத்திரத்தின்படி, 2 A × 5 Ω = 10 V.',
    },
    misconceptionTag: 'ohm-inversion',
    sourceRefLabel: 'DC Circuits PDF, p. 6',
  },
  {
    id: 'q-ohm-int-1',
    topicId: 'ohms-law',
    difficulty: 'intermediate',
    prompt: {
      en: 'A 12 V supply connects to a 4 kΩ resistor. What is the current in milliamperes (mA)?',
      ta: '12 V மின்னழுத்த மூலம் 4 kΩ மின்தடையுடன் இணைக்கப்பட்டுள்ளது. மின்னோட்டம் மில்லி ஆம்பியரில் (mA) எவ்வளவு?',
    },
    options: [
      { id: 'a', label: { en: '3 A', ta: '3 A' } },
      { id: 'b', label: { en: '3 mA', ta: '3 mA' } },
      { id: 'c', label: { en: '0.33 mA', ta: '0.33 mA' } },
      { id: 'd', label: { en: '48 mA', ta: '48 mA' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Convert 4 kΩ to 4000 Ω. Then I = 12 / 4000 = 0.003 A = 3 mA.',
      ta: '4 kΩ = 4000 Ω என மாற்றவும். பின்னர் I = 12 / 4000 = 0.003 A = 3 mA.',
    },
    misconceptionTag: 'unit-conversion',
    sourceRefLabel: 'DC Circuits PDF, p. 7',
  },
  {
    id: 'q-ohm-adv-1',
    topicId: 'ohms-law',
    difficulty: 'advanced',
    prompt: {
      en: 'If voltage across a fixed resistor is doubled while resistance remains constant, what happens to the current?',
      ta: 'மின்தடை மாறாமல் இருக்கும்போது, மின்னழுத்தம் இருமடங்கானால் மின்னோட்டம் என்னவாகும்?',
    },
    options: [
      { id: 'a', label: { en: 'It drops to half', ta: 'அது பாதியாகக் குறையும்' } },
      { id: 'b', label: { en: 'It stays unchanged', ta: 'அது மாறாது' } },
      { id: 'c', label: { en: 'It doubles', ta: 'அது இருமடங்காகும்' } },
      { id: 'd', label: { en: 'It quadruples', ta: 'அது நான்கு மடங்காகும்' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Because I = V / R and R is constant, doubling V directly doubles I.',
      ta: 'I = V / R மற்றும் R மாறிலி என்பதால், V இருமடங்கானால் I-ம் இருமடங்காகும்.',
    },
    misconceptionTag: 'ohm-inversion',
    sourceRefLabel: 'DC Circuits PDF, p. 8',
  },

  // Series Circuits
  {
    id: 'q-ser-basic-1',
    topicId: 'series-circuits',
    difficulty: 'basic',
    prompt: {
      en: 'Three resistors of 2 Ω, 3 Ω, and 5 Ω are connected in series. What is their total resistance?',
      ta: '2 Ω, 3 Ω மற்றும் 5 Ω ஆகிய மூன்று மின்தடைகள் தொடராக இணைக்கப்பட்டுள்ளன. மொத்த மின்தடை என்ன?',
    },
    options: [
      { id: 'a', label: { en: '10 Ω', ta: '10 Ω' } },
      { id: 'b', label: { en: '1.0 Ω', ta: '1.0 Ω' } },
      { id: 'c', label: { en: '30 Ω', ta: '30 Ω' } },
      { id: 'd', label: { en: '3.33 Ω', ta: '3.33 Ω' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'In series, resistances add directly: 2 Ω + 3 Ω + 5 Ω = 10 Ω.',
      ta: 'தொடர் சுற்றில் மின்தடைகள் நேரடியாகக் கூடும்: 2 Ω + 3 Ω + 5 Ω = 10 Ω.',
    },
    misconceptionTag: 'series-current-drop',
    sourceRefLabel: 'Board Photo, Single Loop',
  },
  {
    id: 'q-ser-int-1',
    topicId: 'series-circuits',
    difficulty: 'intermediate',
    prompt: {
      en: 'A 12 V battery feeds R₁ = 4 Ω and R₂ = 8 Ω in series. What current flows through R₂?',
      ta: '12 V மின்கலம் R₁ = 4 Ω மற்றும் R₂ = 8 Ω தொடர் சுற்றுக்கு மின்சாரம் தருகிறது. R₂ வழியாகப் பாயும் மின்னோட்டம் என்ன?',
    },
    options: [
      { id: 'a', label: { en: '3 A', ta: '3 A' } },
      { id: 'b', label: { en: '1.5 A', ta: '1.5 A' } },
      { id: 'c', label: { en: '1 A', ta: '1 A' } },
      { id: 'd', label: { en: '0.5 A', ta: '0.5 A' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Total resistance is 4 + 8 = 12 Ω. Current is I = 12 / 12 = 1 A everywhere in the single loop.',
      ta: 'மொத்த மின்தடை 4 + 8 = 12 Ω. ஒரே பாதையில் மின்னோட்டம் I = 12 / 12 = 1 A என எல்லா இடத்திலும் சமம்.',
    },
    misconceptionTag: 'series-current-drop',
    sourceRefLabel: 'DC Circuits PDF, p. 11',
  },
  {
    id: 'q-ser-adv-1',
    topicId: 'series-circuits',
    difficulty: 'advanced',
    prompt: {
      en: 'In a series loop of 4 Ω and 8 Ω with a 12 V supply, what is the voltage drop across the 8 Ω resistor?',
      ta: '12 V மூலத்துடன் 4 Ω மற்றும் 8 Ω தொடர் சுற்றில், 8 Ω மின்தடையின் குறுக்கே மின்னழுத்த வீழ்ச்சி என்ன?',
    },
    options: [
      { id: 'a', label: { en: '4 V', ta: '4 V' } },
      { id: 'b', label: { en: '6 V', ta: '6 V' } },
      { id: 'c', label: { en: '8 V', ta: '8 V' } },
      { id: 'd', label: { en: '12 V', ta: '12 V' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'Current is 1 A, so V₂ = I × R₂ = 1 A × 8 Ω = 8 V. (The 4 Ω resistor drops the other 4 V.)',
      ta: 'மின்னோட்டம் 1 A என்பதால் V₂ = 1 A × 8 Ω = 8 V. (4 Ω மின்தடை மீதமுள்ள 4 V ஐ எடுத்துக்கொள்ளும்.)',
    },
    misconceptionTag: 'series-current-drop',
    sourceRefLabel: 'DC Circuits PDF, p. 12',
  },

  // Parallel Circuits
  {
    id: 'q-par-basic-1',
    topicId: 'parallel-circuits',
    difficulty: 'basic',
    prompt: {
      en: 'Two 6 Ω resistors are connected in parallel. What is the equivalent resistance?',
      ta: 'இரண்டு 6 Ω மின்தடைகள் இணை முறையில் இணைக்கப்பட்டுள்ளன. மொத்த மின்தடை என்ன?',
    },
    options: [
      { id: 'a', label: { en: '12 Ω', ta: '12 Ω' } },
      { id: 'b', label: { en: '6 Ω', ta: '6 Ω' } },
      { id: 'c', label: { en: '3 Ω', ta: '3 Ω' } },
      { id: 'd', label: { en: '0.33 Ω', ta: '0.33 Ω' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: '1/R_total = 1/6 + 1/6 = 2/6 = 1/3. Taking the reciprocal gives R_total = 3 Ω.',
      ta: '1/R_total = 1/6 + 1/6 = 2/6 = 1/3. தலைகீழாக மாற்றினால் R_total = 3 Ω கிடைக்கும்.',
    },
    misconceptionTag: 'parallel-reciprocal',
    sourceRefLabel: 'Parallel Lab Manual, p. 3',
  },
  {
    id: 'q-par-int-1',
    topicId: 'parallel-circuits',
    difficulty: 'intermediate',
    prompt: {
      en: 'A 12 V source feeds two parallel branches: R₁ = 4 Ω and R₂ = 12 Ω. What is the total current from the source?',
      ta: '12 V மூலம் R₁ = 4 Ω மற்றும் R₂ = 12 Ω இணைக் கிளைகளுக்கு மின்சாரம் தருகிறது. மூலத்திலிருந்து வரும் மொத்த மின்னோட்டம் என்ன?',
    },
    options: [
      { id: 'a', label: { en: '0.75 A', ta: '0.75 A' } },
      { id: 'b', label: { en: '1 A', ta: '1 A' } },
      { id: 'c', label: { en: '3 A', ta: '3 A' } },
      { id: 'd', label: { en: '4 A', ta: '4 A' } },
    ],
    correctOptionId: 'd',
    explanation: {
      en: 'Both branches get 12 V. I₁ = 12/4 = 3 A and I₂ = 12/12 = 1 A. Total current is 3 A + 1 A = 4 A.',
      ta: 'இரண்டு கிளைகளுக்கும் 12 V கிடைக்கும். I₁ = 12/4 = 3 A, I₂ = 12/12 = 1 A. மொத்த மின்னோட்டம் 3 + 1 = 4 A.',
    },
    misconceptionTag: 'parallel-reciprocal',
    sourceRefLabel: 'Parallel Lab Manual, p. 4',
  },
  {
    id: 'q-par-adv-1',
    topicId: 'parallel-circuits',
    difficulty: 'advanced',
    prompt: {
      en: 'Adding a third identical resistor in parallel to an existing two-resistor parallel bank will:',
      ta: 'இரண்டு மின்தடைகள் உள்ள இணை சுற்றில் மூன்றாவதாக அதே அளவு மின்தடையை இணைத்தால்:',
    },
    options: [
      { id: 'a', label: { en: 'Increase total resistance and lower current', ta: 'மொத்த மின்தடை கூடும், மின்னோட்டம் குறையும்' } },
      { id: 'b', label: { en: 'Decrease total resistance and raise total current', ta: 'மொத்த மின்தடை குறையும், மொத்த மின்னோட்டம் கூடும்' } },
      { id: 'c', label: { en: 'Keep total resistance identical', ta: 'மொத்த மின்தடை மாறாது' } },
      { id: 'd', label: { en: 'Cut branch voltage in half', ta: 'கிளை மின்னழுத்தம் பாதியாகக் குறையும்' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Each added parallel path lets more charge flow simultaneously at the same supply voltage, so total current rises and effective resistance falls.',
      ta: 'புதிய இணைப் பாதை அதே மின்னழுத்தத்தில் கூடுதல் மின்னோட்டம் பாய உதவுவதால், மொத்த மின்னோட்டம் கூடி மொத்த மின்தடை குறையும்.',
    },
    misconceptionTag: 'parallel-reciprocal',
    sourceRefLabel: 'Parallel Lab Manual, p. 4',
  },
];

export const DEMO_DIAGNOSES: MisconceptionDiagnosis[] = [
  {
    id: 'diag-parallel-reciprocal',
    topicId: 'parallel-circuits',
    conceptTitle: {
      en: 'Forgetting to invert 1/R_total in parallel circuits',
      ta: 'இணை சுற்றில் 1/R_total மதிப்பை தலைகீழாக மாற்ற மறத்தல்',
    },
    observedMistake: {
      en: 'Learner answered 0.33 Ω instead of 3 Ω when combining two 6 Ω resistors in parallel.',
      ta: 'இரண்டு 6 Ω மின்தடைகளை இணைக்கும்போது 3 Ω என்பதற்குப் பதிலாக 0.33 Ω என்று பதில் அளிக்கப்பட்டது.',
    },
    whyItHappens: {
      en: 'The parallel formula outputs conductance (1/R_total) first, not resistance directly. Stopping one step early leaves the inverted fraction.',
      ta: 'இணை சுற்று சூத்திரம் முதலில் மின்தடையின் தலைகீழி மதிப்பை (1/R_total) மட்டுமே தரும். கடைசி படியைச் செய்யாமல் விடுவது இந்தத் தவறை ஏற்படுத்துகிறது.',
    },
    severity: 'priority',
    recommendedMethod: 'analogy',
    sourceHint: 'Parallel Lab Manual, p. 3',
    resolved: false,
    lastUpdated: '2026-12-18',
    explanations: [
      {
        method: 'analogy',
        title: {
          en: 'Two checkout lanes analogy',
          ta: 'இரண்டு கட்டண வரிசை ஒப்பீடு',
        },
        body: {
          en: 'Imagine one open checkout lane handles a slow queue. Opening a second identical lane doubles how easily people pass through, cutting total waiting resistance in half — never down to 0.33.',
          ta: 'ஒரு கட்டண வரிசை இருக்கும்போது மக்கள் மெதுவாக செல்வர். அதே போல் இரண்டாவது வரிசையைத் திறந்தால் மக்கள் எளிதாகச் செல்வர்; மொத்த தடை பாதியாகக் குறையும்.',
        },
        workedExample: {
          en: 'Two 6 Ω paths side by side behave like half the resistance of one path: 6 Ω ÷ 2 = 3 Ω.',
          ta: 'இரண்டு 6 Ω பாதைகள் அருகருகே இருந்தால் ஒரு பாதையின் பாதி தடையைப் போல் செயல்படும்: 6 Ω ÷ 2 = 3 Ω.',
        },
        whenHelpful: {
          en: 'Useful when mental intuition checks catch an unrealistic formula output.',
          ta: 'சூத்திர விடை நடைமுறைக்குப் பொருந்துகிறதா என சரிபார்க்க மிகவும் உதவியானது.',
        },
      },
      {
        method: 'step-by-step',
        title: {
          en: 'Three-check arithmetic method',
          ta: 'மூன்று-படி கணக்கீட்டு முறை',
        },
        body: {
          en: 'Always write the left-hand label as "1 / R_total". After adding fractions, explicitly draw a final step labeled "Flip both sides" to obtain R_total.',
          ta: 'இடது பக்கத்தை எப்போதும் "1 / R_total" என எழுதுங்கள். பின்னங்களைக் கூட்டிய பிறகு, "இருபுறமும் தலைகீழாக மாற்றுக" என இறுதி படியை எழுதுங்கள்.',
        },
        workedExample: {
          en: 'Step 1: 1/6 + 1/6 = 2/6. Step 2: Simplify to 1/3. Step 3: Flip to get R_total = 3/1 = 3 Ω.',
          ta: 'படி 1: 1/6 + 1/6 = 2/6. படி 2: சுருக்கினால் 1/3. படி 3: தலைகீழாக மாற்ற R_total = 3 Ω.',
        },
        whenHelpful: {
          en: 'Prevents stopping early during timed exams.',
          ta: 'தேர்வு நேரத்தில் பாதியிலேயே நிறுத்தும் தவறைத் தவிர்க்கும்.',
        },
      },
      {
        method: 'formula-first',
        title: {
          en: 'Product-over-sum shortcut (for two resistors)',
          ta: 'இரு மின்தடைகளுக்கான பெருக்கல்-கூட்டல் சூத்திரம்',
        },
        body: {
          en: 'When only two resistors are in parallel, skip the fraction inversion entirely by using R_total = (R₁ × R₂) / (R₁ + R₂).',
          ta: 'இரண்டு மின்தடைகள் மட்டும் இருந்தால், R_total = (R₁ × R₂) / (R₁ + R₂) என்ற நேரடி சூத்திரத்தைப் பயன்படுத்தலாம்.',
        },
        workedExample: {
          en: 'R_total = (6 × 6) / (6 + 6) = 36 / 12 = 3 Ω.',
          ta: 'R_total = (6 × 6) / (6 + 6) = 36 / 12 = 3 Ω.',
        },
        whenHelpful: {
          en: 'Fastest reliable check for two-branch textbook problems.',
          ta: 'இரண்டு கிளை கணக்குகளுக்கான விரைவான மற்றும் பாதுகாப்பான வழி.',
        },
      },
      {
        method: 'tactile-spatial',
        title: {
          en: 'Braille-friendly rail walkthrough',
          ta: 'தொட்டுணர் தண்டவாள அமைப்பு விளக்கம்',
        },
        body: {
          en: 'Picture two horizontal rails: a top rail and a bottom rail. Each resistor hangs vertically between them. Moving from one resistor to two creates double the vertical width for current to fall through, halving the resistance.',
          ta: 'மேலே ஒன்றும் கீழே ஒன்றுமாக இரு கிடைமட்ட கம்பிகளைக் கற்பனை செய்யுங்கள். அவற்றிற்கிடையே ஒவ்வொரு மின்தடையும் செங்குத்தாகத் தொங்குகிறது. இரண்டு செங்குத்து பாதைகள் சேர்வதால் தடை பாதியாகிறது.',
        },
        workedExample: {
          en: 'One 6 Ω bridge lets 2 A pass from 12 V. Two 6 Ω bridges let 2 A + 2 A = 4 A pass, so R_total = 12 V / 4 A = 3 Ω.',
          ta: 'ஒரு 6 Ω பாலம் 12 V இல் 2 A கடத்தும். இரு 6 Ω பாலங்கள் 4 A கடத்தும். எனவே R_total = 12 V / 4 A = 3 Ω.',
        },
        whenHelpful: {
          en: 'Ideal for screen-reader and blind learners building spatial mental models.',
          ta: 'திரை வாசிப்பான் மற்றும் பார்வை சவால் உள்ள மாணவர்கள் மனப்படம் உருவாக்க சிறந்தது.',
        },
      },
    ],
    reassessmentQuestion: {
      id: 're-par-1',
      topicId: 'parallel-circuits',
      difficulty: 'basic',
      prompt: {
        en: 'Reassessment: Two 10 Ω resistors are connected in parallel. What is the equivalent resistance?',
        ta: 'மறுமதிப்பீடு: இரண்டு 10 Ω மின்தடைகள் இணை முறையில் இணைக்கப்பட்டால், மொத்த மின்தடை என்ன?',
      },
      options: [
        { id: 'a', label: { en: '0.2 Ω', ta: '0.2 Ω' } },
        { id: 'b', label: { en: '5 Ω', ta: '5 Ω' } },
        { id: 'c', label: { en: '10 Ω', ta: '10 Ω' } },
        { id: 'd', label: { en: '20 Ω', ta: '20 Ω' } },
      ],
      correctOptionId: 'b',
      explanation: {
        en: 'Correct! Two identical 10 Ω parallel paths halve the resistance: 1/10 + 1/10 = 2/10 = 1/5, flipped gives 5 Ω.',
        ta: 'சரி! இரண்டு 10 Ω இணைப் பாதைகள் தடையை பாதியாக்கும்: 1/10 + 1/10 = 2/10 = 1/5, தலைகீழாக மாற்ற 5 Ω.',
      },
      sourceRefLabel: 'Parallel Lab Manual, p. 3',
    },
    isDemoRecord: true,
  },
  {
    id: 'diag-series-current-drop',
    topicId: 'series-circuits',
    conceptTitle: {
      en: 'Assuming current gets used up after the first resistor',
      ta: 'முதல் மின்தடைக்குப் பிறகு மின்னோட்டம் குறைந்துவிடும் என நினைப்பது',
    },
    observedMistake: {
      en: 'Learner selected different current values for R₁ and R₂ in a single-loop series circuit.',
      ta: 'ஒற்றை தொடர் சுற்றில் R₁ மற்றும் R₂ இல் வெவ்வேறு மின்னோட்ட மதிப்புகள் இருக்கும் எனத் தேர்ந்தெடுக்கப்பட்டது.',
    },
    whyItHappens: {
      en: 'Students often confuse voltage drop (which does decrease step by step) with current (which stays equal everywhere in a single loop).',
      ta: 'மின்னழுத்த வீழ்ச்சி (படிப்படியாகக் குறையும்) மற்றும் மின்னோட்டம் (ஒற்றை சுற்றில் எல்லா இடத்திலும் சமம்) ஆகிய இரண்டையும் குழப்பிக் கொள்வதால் இது ஏற்படுகிறது.',
    },
    severity: 'moderate',
    recommendedMethod: 'tactile-spatial',
    sourceHint: 'Lecture Board Photo, Single Loop',
    resolved: false,
    lastUpdated: '2026-12-16',
    explanations: [
      {
        method: 'tactile-spatial',
        title: {
          en: 'Single beaded loop model',
          ta: 'ஒற்றை மணி மாலை மாதிரி',
        },
        body: {
          en: 'Imagine a closed necklace of beads pushed continuously around a table. Every bead moves at the same rate around the ring — passing through R₁ does not make fewer beads arrive at R₂.',
          ta: 'ஒரு மேசையில் மூடிய மணி மாலையைச் சுற்றித் தள்ளுவதைக் கற்பனை செய்யுங்கள். அனைத்து மணிகளும் ஒரே வேகத்தில் நகரும்; R₁ ஐக் கடந்த பிறகும் அதே அளவு மணிகளே R₂ ஐச் சென்றடையும்.',
        },
        workedExample: {
          en: 'In our 12 V, 4 Ω + 8 Ω loop, exactly 1 A passes through the battery, R₁, and R₂.',
          ta: '12 V, 4 Ω + 8 Ω சுற்றில், மின்கலம், R₁ மற்றும் R₂ வழியாக 1 A மின்னோட்டமே பாய்கிறது.',
        },
        whenHelpful: {
          en: 'Builds a clear physical distinction between charge flow (current) and energy loss (voltage).',
          ta: 'மின்னூட்ட ஓட்டத்தையும் (மின்னோட்டம்) ஆற்றல் இழப்பையும் (மின்னழுத்தம்) தெளிவாகப் பிரிக்க உதவும்.',
        },
      },
      {
        method: 'step-by-step',
        title: {
          en: 'Calculate I once, then reuse it',
          ta: 'I மதிப்பை ஒருமுறை கணக்கிட்டு மீண்டும் பயன்படுத்தவும்',
        },
        body: {
          en: 'In any series circuit: first sum R_total, second find I = V / R_total, third multiply that exact same I by each resistor to get V₁ and V₂.',
          ta: 'தொடர் சுற்றில்: முதலில் R_total கூட்டவும், இரண்டாவதாக I = V / R_total காணவும், மூன்றாவதாக அதே I மதிப்பை ஒவ்வொரு மின்தடையாலும் பெருக்கவும்.',
        },
        workedExample: {
          en: 'R_total = 4 + 8 = 12 Ω → I = 12 / 12 = 1 A → V₁ = 1 × 4 = 4 V, V₂ = 1 × 8 = 8 V.',
          ta: 'R_total = 12 Ω → I = 1 A → V₁ = 4 V, V₂ = 8 V.',
        },
        whenHelpful: {
          en: 'Removes ambiguity during multi-part problem solving.',
          ta: 'பல பகுதிகள் கொண்ட கணக்குகளைத் தீர்க்கும்போது குழப்பத்தை நீக்கும்.',
        },
      },
      {
        method: 'analogy',
        title: {
          en: 'Water wheel river analogy',
          ta: 'ஆற்று நீர்ச்சக்கர ஒப்பீடு',
        },
        body: {
          en: 'Two water wheels placed along a single narrow canal receive the same liters of water per second (current), though each wheel uses part of the water’s height/pressure (voltage).',
          ta: 'ஒரே வாய்க்காலில் உள்ள இரு நீர்ச்சக்கரங்களும் ஒரே அளவு நீரைப் பெறும் (மின்னோட்டம்); ஆனால் ஒவ்வொன்றும் நீரின் அழுத்தத்தில் ஒரு பகுதியைப் பயன்படுத்தும் (மின்னழுத்தம்).',
        },
        workedExample: {
          en: 'Same current flows past both resistors, while total pressure (12 V) divides into 4 V + 8 V.',
          ta: 'இரு மின்தடைகளிலும் ஒரே மின்னோட்டம் பாயும்; மொத்த மின்னழுத்தம் (12 V) 4 V + 8 V ஆகப் பிரியும்.',
        },
        whenHelpful: {
          en: 'Great when thinking about energy conservation across a loop.',
          ta: 'ஆற்றல் அழிவின்மை கருத்தைப் புரிந்துகொள்ள உதவும்.',
        },
      },
      {
        method: 'formula-first',
        title: {
          en: 'Kirchhoff conservation statement',
          ta: 'கிர்க்காஃப் அழிவின்மை சமன்பாடு',
        },
        body: {
          en: 'At any two-wire junction along a series loop, current entering equals current leaving (I_in = I_out), enforcing I₁ = I₂.',
          ta: 'தொடர் சுற்றின் எந்தப் புள்ளியிலும் உள்ளே வரும் மின்னோட்டம் வெளியே செல்லும் மின்னோட்டத்திற்குச் சமம் (I_in = I_out).',
        },
        workedExample: {
          en: 'I_battery = I₁ = I₂ = V_source / (R₁ + R₂).',
          ta: 'I_battery = I₁ = I₂ = V_source / (R₁ + R₂).',
        },
        whenHelpful: {
          en: 'Prepares learners directly for Kirchhoff’s Current Law in Unit 2.',
          ta: 'அலகு 2 இல் கிர்க்காஃப் மின்னோட்ட விதியைக் கற்க நேரடி அடித்தளம் அமைக்கும்.',
        },
      },
    ],
    reassessmentQuestion: {
      id: 're-ser-1',
      topicId: 'series-circuits',
      difficulty: 'basic',
      prompt: {
        en: 'Reassessment: A 0.5 A current enters the first resistor in a two-resistor series loop. How much current enters the second resistor?',
        ta: 'மறுமதிப்பீடு: இரண்டு மின்தடைகள் கொண்ட தொடர் சுற்றில் முதல் மின்தடையில் 0.5 A நுழைந்தால், இரண்டாவது மின்தடையில் எவ்வளவு மின்னோட்டம் நுழையும்?',
      },
      options: [
        { id: 'a', label: { en: '0.25 A', ta: '0.25 A' } },
        { id: 'b', label: { en: '0.5 A', ta: '0.5 A' } },
        { id: 'c', label: { en: '1.0 A', ta: '1.0 A' } },
        { id: 'd', label: { en: '0 A', ta: '0 A' } },
      ],
      correctOptionId: 'b',
      explanation: {
        en: 'Correct! In a series circuit, charge has only one path, so current remains 0.5 A through every component.',
        ta: 'சரி! தொடர் சுற்றில் ஒரே பாதை மட்டுமே உள்ளதால், ஒவ்வொரு உறுப்பிலும் 0.5 A மின்னோட்டமே பாயும்.',
      },
      sourceRefLabel: 'Board Photo, Single Loop',
    },
    isDemoRecord: true,
  },
  {
    id: 'diag-ohm-unit-conversion',
    topicId: 'ohms-law',
    conceptTitle: {
      en: 'Mixing kilohms (kΩ) and amperes (A) without conversion',
      ta: 'கிலோ ஓம் (kΩ) மற்றும் ஆம்பியர் (A) அலகுகளை மாற்றாமல் கணக்கிடுதல்',
    },
    observedMistake: {
      en: 'Learner divided 12 V by 4 instead of 4000 Ω, writing 3 A instead of 3 mA.',
      ta: '12 V ஐ 4000 Ω ஆல் வகுப்பதற்குப் பதிலாக 4 ஆல் வகுத்து 3 mA என்பதற்குப் பதில் 3 A என எழுதப்பட்டது.',
    },
    whyItHappens: {
      en: 'Skipping SI prefix conversion (k = 10³, m = 10⁻³) causes answers off by a factor of 1000.',
      ta: 'SI முன்னொட்டு மாற்றத்தை (k = 10³, m = 10⁻³) தவிர்ப்பதால் விடை 1000 மடங்கு தவறாகிவிடுகிறது.',
    },
    severity: 'moderate',
    recommendedMethod: 'step-by-step',
    sourceHint: 'DC Circuits PDF, p. 7',
    resolved: true,
    lastUpdated: '2026-12-14',
    explanations: [
      {
        method: 'step-by-step',
        title: {
          en: 'Unit-first checklist',
          ta: 'அலகு-முதல் சரிபார்ப்பு பட்டியல்',
        },
        body: {
          en: 'Before writing any formula, rewrite every value in base units: volts (V), amperes (A), and ohms (Ω). Only divide once prefixes are removed.',
          ta: 'சூத்திரத்தை எழுதும் முன் அனைத்து மதிப்புகளையும் அடிப்படை அலகுகளில் (V, A, Ω) மாற்றவும். பின்னரே கணக்கிடவும்.',
        },
        workedExample: {
          en: 'V = 12 V, R = 4 kΩ = 4,000 Ω → I = 12 / 4,000 = 0.003 A = 3 mA.',
          ta: 'V = 12 V, R = 4 kΩ = 4,000 Ω → I = 12 / 4,000 = 0.003 A = 3 mA.',
        },
        whenHelpful: {
          en: 'Prevents factor-of-1000 errors across all engineering courses.',
          ta: 'அனைத்து பொறியியல் பாடங்களிலும் 1000 மடங்கு பிழையைத் தவிர்க்கும்.',
        },
      },
      {
        method: 'analogy',
        title: {
          en: 'Kilometers and meters comparison',
          ta: 'கிலோமீட்டர் மற்றும் மீட்டர் ஒப்பீடு',
        },
        body: {
          en: 'Just as 1 km equals 1,000 m, 1 kΩ equals 1,000 Ω. Dividing volts directly by kilohms automatically produces milliamperes (mA).',
          ta: '1 km = 1,000 m என்பது போலவே, 1 kΩ = 1,000 Ω ஆகும். வோல்ட்டை கிலோ ஓமால் வகுத்தால் நேரடியாக மில்லி ஆம்பியர் (mA) கிடைக்கும்.',
        },
        workedExample: {
          en: '12 V ÷ 4 kΩ = 3 mA (shortcut check).',
          ta: '12 V ÷ 4 kΩ = 3 mA (விரைவு சரிபார்ப்பு).',
        },
        whenHelpful: {
          en: 'Memorable mental check once base conversions feel natural.',
          ta: 'அடிப்படை மாற்றங்கள் பழகிய பிறகு விரைவான சரிபார்ப்பிற்கு உதவும்.',
        },
      },
    ],
    reassessmentQuestion: {
      id: 're-ohm-1',
      topicId: 'ohms-law',
      difficulty: 'basic',
      prompt: {
        en: 'Reassessment: A 10 V source connects to a 2 kΩ resistor. What is the current?',
        ta: 'மறுமதிப்பீடு: 10 V மூலம் 2 kΩ மின்தடையுடன் இணைக்கப்பட்டால் மின்னோட்டம் என்ன?',
      },
      options: [
        { id: 'a', label: { en: '5 A', ta: '5 A' } },
        { id: 'b', label: { en: '5 mA', ta: '5 mA' } },
        { id: 'c', label: { en: '20 mA', ta: '20 mA' } },
        { id: 'd', label: { en: '0.2 mA', ta: '0.2 mA' } },
      ],
      correctOptionId: 'b',
      explanation: {
        en: 'Correct! 2 kΩ = 2000 Ω, so I = 10 / 2000 = 0.005 A = 5 mA.',
        ta: 'சரி! 2 kΩ = 2000 Ω, எனவே I = 10 / 2000 = 0.005 A = 5 mA.',
      },
      sourceRefLabel: 'DC Circuits PDF, p. 7',
    },
    isDemoRecord: true,
  },
];

export const DEMO_PROGRESS_SUMMARY: LearnerProgressSummary = {
  learnerName: 'Ananya Sundaram',
  termLabel: 'Semester 1 · Basic Electrical Engineering',
  overallMasteryPercent: 68,
  studyMinutesThisWeek: 94,
  completedAssessmentsCount: 5,
  resolvedMisconceptionsCount: 1,
  totalMisconceptionsCount: 3,
  topicProgress: [
    {
      topicId: 'ohms-law',
      title: { en: 'Ohm’s Law', ta: 'ஓம் விதி' },
      masteryPercent: 84,
      lessonsCompleted: 3,
      lessonsTotal: 3,
      lastScorePercent: 100,
      openMisconceptions: 0,
      preferredMethod: 'step-by-step',
      lastStudiedAt: '2026-12-18',
    },
    {
      topicId: 'series-circuits',
      title: { en: 'Series Circuits', ta: 'தொடர் சுற்றுகள்' },
      masteryPercent: 68,
      lessonsCompleted: 2,
      lessonsTotal: 3,
      lastScorePercent: 67,
      openMisconceptions: 1,
      preferredMethod: 'tactile-spatial',
      lastStudiedAt: '2026-12-16',
    },
    {
      topicId: 'parallel-circuits',
      title: { en: 'Parallel Circuits', ta: 'இணை சுற்றுகள்' },
      masteryPercent: 52,
      lessonsCompleted: 2,
      lessonsTotal: 3,
      lastScorePercent: 33,
      openMisconceptions: 1,
      preferredMethod: 'analogy',
      lastStudiedAt: '2026-12-18',
    },
  ],
  recentSessions: [
    {
      id: 'sess-1',
      topicId: 'parallel-circuits',
      topicTitle: { en: 'Parallel Circuits', ta: 'இணை சுற்றுகள்' },
      activityType: 'adaptation',
      activityLabel: { en: 'Reviewed misconception diagnosis', ta: 'தவறான புரிதல் கண்டறிதல் பார்வை' },
      durationMinutes: 12,
      occurredAt: '2026-12-18',
      outcome: { en: 'Reassessment ready', ta: 'மறுமதிப்பீட்டிற்கு தயார்' },
      status: 'needs-review',
    },
    {
      id: 'sess-2',
      topicId: 'ohms-law',
      topicTitle: { en: 'Ohm’s Law', ta: 'ஓம் விதி' },
      activityType: 'assessment',
      activityLabel: { en: 'Intermediate quiz completed', ta: 'இடைநிலை வினாடி வினா முடிந்தது' },
      durationMinutes: 10,
      occurredAt: '2026-12-17',
      outcome: { en: 'Scored 3/3 (100%)', ta: '3/3 மதிப்பெண் (100%)' },
      status: 'completed',
    },
    {
      id: 'sess-3',
      topicId: 'series-circuits',
      topicTitle: { en: 'Series Circuits', ta: 'தொடர் சுற்றுகள்' },
      activityType: 'lesson',
      activityLabel: { en: 'Spatial walkthrough (Tamil audio)', ta: 'இடம் சார்ந்த விளக்கம் (தமிழ் ஒலி)' },
      durationMinutes: 18,
      occurredAt: '2026-12-16',
      outcome: { en: '2 of 3 sections completed', ta: '3 இல் 2 பகுதிகள் முடிந்தது' },
      status: 'in-progress',
    },
    {
      id: 'sess-4',
      topicId: 'parallel-circuits',
      topicTitle: { en: 'Parallel Circuits', ta: 'இணை சுற்றுகள்' },
      activityType: 'upload',
      activityLabel: { en: 'Added Lab Manual Excerpt PDF', ta: 'ஆய்வகக் கையேடு PDF சேர்க்கப்பட்டது' },
      durationMinutes: 4,
      occurredAt: '2026-12-15',
      outcome: { en: 'Demo reference indexed', ta: 'மாதிரி குறிப்பு இணைக்கப்பட்டது' },
      status: 'completed',
    },
  ],
  assessmentHistory: [
    {
      id: 'hist-1',
      topicId: 'parallel-circuits',
      topicTitle: { en: 'Parallel Circuits', ta: 'இணை சுற்றுகள்' },
      difficulty: 'basic',
      correctCount: 1,
      totalQuestions: 3,
      scorePercent: 33,
      takenAt: '2026-12-18',
      methodBeforeQuiz: 'formula-first',
    },
    {
      id: 'hist-2',
      topicId: 'ohms-law',
      topicTitle: { en: 'Ohm’s Law', ta: 'ஓம் விதி' },
      difficulty: 'intermediate',
      correctCount: 3,
      totalQuestions: 3,
      scorePercent: 100,
      takenAt: '2026-12-17',
      methodBeforeQuiz: 'step-by-step',
    },
    {
      id: 'hist-3',
      topicId: 'series-circuits',
      topicTitle: { en: 'Series Circuits', ta: 'தொடர் சுற்றுகள்' },
      difficulty: 'intermediate',
      correctCount: 2,
      totalQuestions: 3,
      scorePercent: 67,
      takenAt: '2026-12-16',
      methodBeforeQuiz: 'tactile-spatial',
    },
    {
      id: 'hist-4',
      topicId: 'ohms-law',
      topicTitle: { en: 'Ohm’s Law', ta: 'ஓம் விதி' },
      difficulty: 'basic',
      correctCount: 2,
      totalQuestions: 3,
      scorePercent: 67,
      takenAt: '2026-12-13',
      methodBeforeQuiz: 'analogy',
    },
    {
      id: 'hist-5',
      topicId: 'series-circuits',
      topicTitle: { en: 'Series Circuits', ta: 'தொடர் சுற்றுகள்' },
      difficulty: 'basic',
      correctCount: 2,
      totalQuestions: 3,
      scorePercent: 67,
      takenAt: '2026-12-11',
      methodBeforeQuiz: 'step-by-step',
    },
  ],
  teachingMethodMetrics: [
    {
      method: 'tactile-spatial',
      label: TEACHING_METHOD_LABELS['tactile-spatial'],
      sessionsCount: 4,
      averageReassessmentGain: 28,
      averageRetentionPercent: 86,
      bestForTopics: { en: 'Series Circuits, Parallel node layout', ta: 'தொடர் சுற்றுகள், இணை சந்திப்பு அமைப்பு' },
    },
    {
      method: 'step-by-step',
      label: TEACHING_METHOD_LABELS['step-by-step'],
      sessionsCount: 6,
      averageReassessmentGain: 24,
      averageRetentionPercent: 82,
      bestForTopics: { en: 'Ohm’s Law unit conversions', ta: 'ஓம் விதி அலகு மாற்றங்கள்' },
    },
    {
      method: 'analogy',
      label: TEACHING_METHOD_LABELS.analogy,
      sessionsCount: 3,
      averageReassessmentGain: 19,
      averageRetentionPercent: 76,
      bestForTopics: { en: 'Parallel resistance intuition', ta: 'இணை மின்தடை உள்ளுணர்வு' },
    },
    {
      method: 'formula-first',
      label: TEACHING_METHOD_LABELS['formula-first'],
      sessionsCount: 2,
      averageReassessmentGain: 11,
      averageRetentionPercent: 64,
      bestForTopics: { en: 'Quick revision after mastery', ta: 'தேர்ச்சிக்குப் பின் விரைவு திருப்புதல்' },
    },
  ],
  isDemoRecord: true,
};
