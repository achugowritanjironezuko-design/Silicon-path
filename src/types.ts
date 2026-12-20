export type GradeLevel = 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type EngineerRole = 'hardware' | 'software';

export type TrackId =
  | 'math-physics'
  | 'graphics'
  | 'parallel-cuda'
  | 'ai-tensor'
  | 'robotics-hardware';

export type SimulationId =
  | 'parallelism'
  | 'raytracing'
  | 'cuda-matrix'
  | 'robotics'
  | 'vlsi-floorplan';

export type AppView = 'roadmap' | 'simulations' | 'lessons' | 'portfolio';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyResource {
  title: string;
  kind: 'Book' | 'Tool' | 'Course' | 'Competition';
  note: string;
}

export interface Lesson {
  id: string;
  grade: GradeLevel;
  track: TrackId;
  roleFocus: 'hardware' | 'software' | 'both';
  title: string;
  durationMin: number;
  summary: string;
  keyTakeaways: string[];
  artifactTitle: string;
  artifactLanguage: 'math' | 'python' | 'cpp' | 'cuda' | 'verilog' | 'pseudocode';
  artifactBody: string;
  milestonePrompt: string;
  schoolSubjects: string[];
  studyResources: StudyResource[];
  linkedSimulation?: SimulationId;
  quiz: QuizQuestion;
}

export interface GradeProfile {
  grade: GradeLevel;
  stageLabel: string;
  title: string;
  focus: string;
  mathMilestone: string;
  hardwareFocus: string;
  softwareFocus: string;
  schoolCourses: string[];
  hardwareProject: string;
  softwareProject: string;
  booksAndTools: StudyResource[];
  capstoneProject: string;
  recommendedSim: SimulationId;
}

export interface GlossaryTerm {
  term: string;
  role: 'hardware' | 'software' | 'both';
  grade: GradeLevel;
  plainSummary: string;
  whyItMatters: string;
}

export interface CareerRoleGuide {
  title: string;
  category: EngineerRole;
  teamFocus: string;
  dailyWork: string;
  collegeMajors: string[];
  keySkills: string[];
}

export interface PortfolioEntry {
  id: string;
  title: string;
  grade: GradeLevel;
  track: TrackId;
  summary: string;
  referenceUrl: string;
  skills: string[];
  completedDate: string;
}

export interface StudentProgressState {
  specialization: EngineerRole | null;
  activeGrade: GradeLevel;
  completedLessonIds: string[];
  quizScores: Record<string, { selectedIndex: number; correct: boolean }>;
  exploredSimulations: SimulationId[];
  portfolioEntries: PortfolioEntry[];
  studentName: string;
}
