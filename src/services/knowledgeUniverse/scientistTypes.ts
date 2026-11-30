export type ScientistCategory =
  | 'mathematics'
  | 'physics'
  | 'computer_science'
  | 'astronomy'
  | 'chemistry'
  | 'biology_medicine';

export type HistoricalEra =
  | 'ancient'
  | 'medieval'
  | 'scientific_revolution'
  | 'classical'
  | 'modern_physics'
  | 'quantum_age'
  | 'information_age';

export type DiscoveryType = 'discovery' | 'theory' | 'invention' | 'contribution';

export interface ScientistDiscoveryItem {
  id?: string;
  title: string;
  type: DiscoveryType | 'Discovery' | 'Theory' | 'Invention' | 'Contribution';
  year?: number | string;
  description: string;
  impact?: string;
  significance?: string;
  interactiveDemoAvailable?: boolean;
}

export interface ScientistEquationItem {
  name: string;
  latex: string;
  equation?: string;
  plainEnglish?: string;
  plainEnglishExplanation?: string;
  significance?: string;
  variables?: Array<{ symbol: string; meaning: string }>;
  numericalExample?: { problem: string; solution: string };
}

export interface ScientistProfile {
  id: string;
  name: string;
  fullName: string;
  nativeName?: string;
  lifespan: string;
  lifeSpan?: string;
  birthYear: number;
  birthDate?: string;
  deathYear?: number;
  deathDate?: string;
  birthPlace: string;
  nationality: string;
  country?: string;
  category: ScientistCategory;
  field: string[];
  subDisciplines?: string[];
  historicalEra: HistoricalEra;
  epoch?: HistoricalEra;
  eraName: string;
  specialBadge?: string;
  avatarIcon: string;
  portraitUrl?: string;
  avatarUrl?: string;
  tags: string[];
  tagline: string;
  summary?: string;
  quote?: string;
  educationAndEarlyLife: string;
  earlyLifeAndEducation?: string;
  biography: string;
  discoveriesAndTheories: ScientistDiscoveryItem[];
  majorDiscoveries: any[]; // Backwards compatibility & polymorphic discovery items
  famousEquations: ScientistEquationItem[];
  keyEquations: string[]; // For backwards compatibility
  famousExperiments: string[];
  modernApplications: string[];
  impactOnModernScience: string;
  verifiedFacts: string[];
  interestingFacts?: string[];
  awards?: string[];
  relatedScientists: string[];
  nobelPrize?: {
    year: number;
    category: string;
    citation: string;
  };
  referencesAndFurtherReading: Array<{
    title: string;
    url: string;
    platform: string;
    isAuthoritative?: boolean;
  }>;
  referenceLinks?: Array<{
    label: string;
    url: string;
  }>;
  recommendedLectures?: Array<{
    title: string;
    speakerOrHost: string;
    url: string;
    platform: string;
  }>;
}
