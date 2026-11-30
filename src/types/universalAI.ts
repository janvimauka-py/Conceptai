import { z } from 'zod';

export type UniversalDomain =
  | 'computer_science'
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'medicine_health'
  | 'finance_economics'
  | 'history_geography'
  | 'engineering'
  | 'ai_machine_learning'
  | 'general_conversation'
  | 'career_guidance'
  | 'everyday_problem';

export type UniversalIntent =
  | 'conversation'
  | 'educational_explanation'
  | 'code_problem_solving'
  | 'health_guidance'
  | 'math_solution'
  | 'historical_overview'
  | 'practical_advice'
  | 'comparison';

export type VisualizationType =
  | 'none'
  | 'dsa_interactive'
  | 'code_demo'
  | 'math_graph'
  | 'chart'
  | 'timeline'
  | 'medical_guidance'
  | 'interactive_3d'
  | 'flowchart'
  | 'comparison_table';

export interface ConceptSection {
  title: string;
  content: string;
  type?: 'text' | 'code' | 'callout' | 'warning' | 'steps' | 'table';
  codeLanguage?: string;
}

export interface ConceptVisualization {
  type: VisualizationType;
  title: string;
  description: string;
  data?: any;
  interactive: boolean;
}

export interface CodeSnippetData {
  language: string;
  code: string;
  explanation: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  output?: string;
}

export interface MathData {
  equation: string;
  solutionSteps: string[];
  graphType?: 'polynomial' | 'linear' | 'trigonometric' | 'exponential';
  functionExpression?: string;
  roots?: number[];
}

export interface MedicalInfo {
  symptomQuestions: string[];
  selfCareSteps: string[];
  warningSigns: string[];
  disclaimer: string;
}

export interface TimelineEvent {
  year: string;
  title: string;
  description: string;
}

export interface ChartData {
  chartType: 'bar' | 'line' | 'pie';
  labels: string[];
  datasets: Array<{
    label: string;
    values: number[];
  }>;
}

export interface DSAConfig {
  algorithmType: 'binary_search' | 'linked_list' | 'bubble_sort' | 'quick_sort' | 'stack_lifo' | 'binary_tree';
  target?: number;
  initialArray?: number[];
}

export interface UniversalConceptResponse {
  query: string;
  title: string;
  topic?: string;
  subject?: string;
  domain: UniversalDomain | string;
  subdomain?: string;
  intent: UniversalIntent | string;
  language: string;
  summary: string;
  answer: string;
  simpleExplanation?: string;
  detailedExplanation?: string;
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced';
  sections?: ConceptSection[];
  examples?: Array<{
    title: string;
    explanation: string;
    code?: string;
  }>;
  visualizations?: ConceptVisualization[];
  codeSnippet?: CodeSnippetData;
  mathData?: MathData;
  medicalInfo?: MedicalInfo;
  timelineEvents?: TimelineEvent[];
  chartData?: ChartData;
  dsaConfig?: DSAConfig;
  equations?: Array<{
    name: string;
    formula: string;
    plainEnglish: string;
    symbols: Array<{
      symbol: string;
      meaning: string;
      siUnit: string;
    }>;
    conditions?: string;
    derivation?: string;
    numericalExample?: {
      problem: string;
      solution: string;
    };
  }>;
  importantConcepts?: Array<{
    title: string;
    explanation: string;
    icon?: string;
  }>;
  realWorldApplications?: Array<{
    title: string;
    description: string;
  }>;
  diagram?: {
    type: 'flowchart' | 'sequence' | 'architecture' | 'steps';
    title: string;
    content: string;
    caption: string;
  };
  matchedEnvironment?: {
    id: string;
    name: string;
    relevance: string;
    suggestedEventId?: string;
  };
  interactive3DConcept?: {
    modelType: string;
    title: string;
    description: string;
  };
  learningResources?: Array<{
    title: string;
    platform: string;
    url: string;
    type: string;
    whyRecommended: string;
  }>;
  sources?: Array<{
    title: string;
    url: string;
    platform?: string;
    date?: string;
  }>;
  groundingSources?: Array<{ title: string; url: string }>;
  followUpQuestions: string[];
  requiresClarification?: boolean;
  clarificationPrompt?: string;
  grounded?: boolean;
  model?: string;
  provider?: string;
}

export const UniversalConceptResponseZodSchema = z.object({
  query: z.string().default(''),
  title: z.string().default('Concept Overview'),
  subject: z.string().nullish().default('General Knowledge'),
  domain: z.string().nullish().default('general_conversation'),
  subdomain: z.string().nullish(),
  intent: z.string().nullish().default('educational_explanation'),
  language: z.string().nullish().default('en'),
  summary: z.string().nullish().default(''),
  answer: z.string().nullish().default(''),
  simpleExplanation: z.string().nullish(),
  detailedExplanation: z.string().nullish(),
  difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).nullish().default('intermediate'),
  sections: z
    .array(
      z.object({
        title: z.string().default(''),
        content: z.string().default(''),
        type: z.enum(['text', 'code', 'callout', 'warning', 'steps', 'table']).nullish().default('text'),
        codeLanguage: z.string().nullish(),
      })
    )
    .nullish()
    .default([]),
  examples: z
    .array(
      z.object({
        title: z.string().default(''),
        explanation: z.string().default(''),
        code: z.string().nullish(),
      })
    )
    .nullish(),
  visualizations: z
    .array(
      z.object({
        type: z.enum([
          'none',
          'dsa_interactive',
          'code_demo',
          'math_graph',
          'chart',
          'timeline',
          'medical_guidance',
          'interactive_3d',
          'flowchart',
          'comparison_table',
        ]).nullish().default('none'),
        title: z.string().nullish().default(''),
        description: z.string().nullish().default(''),
        data: z.any().nullish(),
        interactive: z.boolean().nullish().default(false),
      })
    )
    .nullish()
    .default([]),
  codeSnippet: z
    .object({
      language: z.string().nullish().default('python'),
      code: z.string().nullish().default(''),
      explanation: z.string().nullish().default(''),
      timeComplexity: z.string().nullish(),
      spaceComplexity: z.string().nullish(),
      output: z.string().nullish(),
    })
    .nullish(),
  mathData: z
    .object({
      equation: z.string().nullish().default(''),
      solutionSteps: z.array(z.string()).nullish().default([]),
      graphType: z.enum(['polynomial', 'linear', 'trigonometric', 'exponential']).nullish(),
      functionExpression: z.string().nullish(),
      roots: z.array(z.number()).nullish(),
    })
    .nullish(),
  medicalInfo: z
    .object({
      symptomQuestions: z.array(z.string()).nullish().default([]),
      selfCareSteps: z.array(z.string()).nullish().default([]),
      warningSigns: z.array(z.string()).nullish().default([]),
      disclaimer: z.string().nullish().default('This information is for general educational guidance only and is not medical advice. Consult a healthcare professional.'),
    })
    .nullish(),
  timelineEvents: z
    .array(
      z.object({
        year: z.string().nullish().default(''),
        title: z.string().nullish().default(''),
        description: z.string().nullish().default(''),
      })
    )
    .nullish(),
  chartData: z
    .object({
      chartType: z.enum(['bar', 'line', 'pie']).nullish().default('bar'),
      labels: z.array(z.string()).nullish().default([]),
      datasets: z.array(
        z.object({
          label: z.string().nullish().default(''),
          values: z.array(z.number()).nullish().default([]),
        })
      ).nullish().default([]),
    })
    .nullish(),
  dsaConfig: z
    .object({
      algorithmType: z.enum(['binary_search', 'linked_list', 'bubble_sort', 'quick_sort', 'stack_lifo', 'binary_tree']).nullish().default('binary_search'),
      target: z.number().nullish(),
      initialArray: z.array(z.number()).nullish(),
    })
    .nullish(),
  equations: z
    .array(
      z.object({
        name: z.string().nullish().default(''),
        formula: z.string().nullish().default(''),
        plainEnglish: z.string().nullish().default(''),
        symbols: z
          .array(
            z.object({
              symbol: z.string().nullish().default(''),
              meaning: z.string().nullish().default(''),
              siUnit: z.string().nullish().default(''),
            })
          )
          .nullish()
          .default([]),
        conditions: z.string().nullish(),
        derivation: z.string().nullish(),
        numericalExample: z
          .object({
            problem: z.string().nullish().default(''),
            solution: z.string().nullish().default(''),
          })
          .nullish(),
      })
    )
    .nullish(),
  importantConcepts: z
    .array(
      z.object({
        title: z.string().nullish().default(''),
        explanation: z.string().nullish().default(''),
        icon: z.string().nullish(),
      })
    )
    .nullish(),
  realWorldApplications: z
    .array(
      z.object({
        title: z.string().nullish().default(''),
        description: z.string().nullish().default(''),
      })
    )
    .nullish(),
  diagram: z
    .object({
      type: z.string().nullish().default('flowchart'),
      title: z.string().nullish().default('Process Diagram'),
      content: z.string().nullish().default(''),
      caption: z.string().nullish().default(''),
    })
    .nullish(),
  matchedEnvironment: z
    .object({
      id: z.string().nullish().default(''),
      name: z.string().nullish().default(''),
      relevance: z.string().nullish().default(''),
      suggestedEventId: z.string().nullish(),
    })
    .nullish(),
  interactive3DConcept: z
    .object({
      modelType: z.string().nullish().default(''),
      title: z.string().nullish().default(''),
      description: z.string().nullish().default(''),
    })
    .nullish(),
  learningResources: z
    .array(
      z.object({
        title: z.string().nullish().default(''),
        platform: z.string().nullish().default(''),
        url: z.string().nullish().default(''),
        type: z.string().nullish().default(''),
        whyRecommended: z.string().nullish().default(''),
      })
    )
    .nullish(),
  sources: z
    .array(
      z.object({
        title: z.string().nullish().default(''),
        url: z.string().nullish().default(''),
        platform: z.string().nullish(),
        date: z.string().nullish(),
      })
    )
    .nullish(),
  followUpQuestions: z.array(z.string()).nullish().default([]),
  requiresClarification: z.boolean().nullish().default(false),
  clarificationPrompt: z.string().nullish(),
  grounded: z.boolean().nullish(),
  model: z.string().nullish(),
  provider: z.string().nullish(),
});
