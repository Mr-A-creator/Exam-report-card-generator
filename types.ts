export interface Subject {
  id: string;
  name: string;
  theoryMax: number;
  theoryPass: number;
  practicalMax: number;
  practicalPass: number;
  creditHour?: number; // Added optional credit hour
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  marks: Record<string, { theory: number; practical: number }>; // subjectId -> { theory, practical }
  aiRemark?: string;
  attendance?: {
    present: number;
    total: number;
  };
}

export interface ClassGroup {
  id: string;
  name: string;
  subjects: Subject[];
  students: Student[];
}

export interface GradingRule {
  minPercentage: number;
  grade: string;
  gradePoint: number;
  label: string; // e.g., "Excellent", "Good"
  color: string;
}

export interface ReportTemplate {
  themeColor: string; // Hex code
  layoutStyle: 'modern' | 'classic' | 'minimal' | 'official';
  logoUrl: string;
  schoolAddress: string;
  headerAlignment: 'left' | 'center' | 'right';
  showGradingScale: boolean;
  showRemarks: boolean;
  showAttendance: boolean; // Placeholder for future
  signatureText: string;
  fontFamily: 'sans' | 'serif' | 'mono';
}

export interface AppConfig {
  schoolName: string;
  examName: string;
  academicYear: string;
  gradingRules: GradingRule[];
}

export const DEFAULT_GRADING_RULES: GradingRule[] = [
  { minPercentage: 90, grade: 'A+', gradePoint: 4.0, label: 'Outstanding', color: 'text-green-600' },
  { minPercentage: 80, grade: 'A', gradePoint: 3.6, label: 'Excellent', color: 'text-green-500' },
  { minPercentage: 70, grade: 'B+', gradePoint: 3.2, label: 'Very Good', color: 'text-blue-500' },
  { minPercentage: 60, grade: 'B', gradePoint: 2.8, label: 'Good', color: 'text-blue-400' },
  { minPercentage: 50, grade: 'C+', gradePoint: 2.4, label: 'Satisfactory', color: 'text-yellow-500' },
  { minPercentage: 40, grade: 'C', gradePoint: 2.0, label: 'Acceptable', color: 'text-orange-500' },
  { minPercentage: 35, grade: 'D', gradePoint: 1.6, label: 'Basic', color: 'text-orange-600' },
  { minPercentage: 0, grade: 'NG', gradePoint: 0, label: 'Not Graded', color: 'text-red-500' },
];

export const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub_1', name: 'Mathematics', theoryMax: 75, theoryPass: 30, practicalMax: 25, practicalPass: 10, creditHour: 4 },
  { id: 'sub_2', name: 'Science', theoryMax: 50, theoryPass: 20, practicalMax: 50, practicalPass: 20, creditHour: 4 },
  { id: 'sub_3', name: 'English', theoryMax: 75, theoryPass: 30, practicalMax: 25, practicalPass: 10, creditHour: 4 },
  { id: 'sub_4', name: 'Social Studies', theoryMax: 50, theoryPass: 20, practicalMax: 50, practicalPass: 20, creditHour: 4 },
];

export const DEFAULT_TEMPLATE: ReportTemplate = {
  themeColor: '#2563eb', // Blue-600
  layoutStyle: 'modern',
  logoUrl: 'https://cdn-icons-png.flaticon.com/512/2936/2936725.png',
  schoolAddress: 'Birgunj - 15\nParsa, Nepal',
  headerAlignment: 'center',
  showGradingScale: true,
  showRemarks: true,
  showAttendance: true,
  signatureText: 'Class Teacher',
  fontFamily: 'sans'
};