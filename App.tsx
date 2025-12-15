import React, { useState, useMemo } from 'react';
import { 
  AppConfig, 
  Student, 
  Subject, 
  ClassGroup, 
  ReportTemplate, 
  DEFAULT_GRADING_RULES, 
  DEFAULT_SUBJECTS, 
  DEFAULT_TEMPLATE 
} from './types';
import DataEntry from './components/DataEntry';
import SettingsPanel from './components/SettingsPanel';
import MarksheetView from './components/MarksheetView';
import Analytics from './components/Analytics';
import TemplateDesigner from './components/TemplateDesigner';
import { generateStudentRemark, analyzeClassPerformance } from './services/gemini';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  FileText, 
  GraduationCap, 
  BookOpen, 
  Palette 
} from 'lucide-react';

// Demo Data Initialization
const DEMO_STUDENTS_CLASS_A: Student[] = [
  { 
    id: '1', 
    name: 'Alice Johnson', 
    rollNumber: '101', 
    marks: { 
      'sub_1': { theory: 70, practical: 24 }, 
      'sub_2': { theory: 45, practical: 48 }, 
      'sub_3': { theory: 68, practical: 22 }, 
      'sub_4': { theory: 42, practical: 45 } 
    }, 
    aiRemark: 'Alice has shown outstanding performance across all subjects. Her consistent efforts in Mathematics and English are commendable. Keep up the excellent work!',
    attendance: { present: 215, total: 220 }
  },
  { 
    id: '2', 
    name: 'Bob Smith', 
    rollNumber: '102', 
    marks: { 
      'sub_1': { theory: 50, practical: 20 }, 
      'sub_2': { theory: 35, practical: 40 }, 
      'sub_3': { theory: 55, practical: 20 }, 
      'sub_4': { theory: 30, practical: 35 } 
    },
    attendance: { present: 190, total: 220 }
  },
];

const DEMO_STUDENTS_CLASS_B: Student[] = [
  { 
    id: '3', 
    name: 'Charlie Brown', 
    rollNumber: '103', 
    marks: { 
      'sub_b1': { theory: 25, practical: 20 }, 
      'sub_b2': { theory: 30, practical: 22 } 
    },
    attendance: { present: 180, total: 220 }
  },
  { 
    id: '4', 
    name: 'Diana Ross', 
    rollNumber: '104', 
    marks: { 
      'sub_b1': { theory: 48, practical: 48 }, 
      'sub_b2': { theory: 45, practical: 49 } 
    },
    attendance: { present: 218, total: 220 }
  },
];

const DEFAULT_CLASSES: ClassGroup[] = [
  {
    id: 'class_a',
    name: 'Class 10-A',
    subjects: DEFAULT_SUBJECTS,
    students: DEMO_STUDENTS_CLASS_A
  },
  {
    id: 'class_b',
    name: 'Class 9-B',
    subjects: [
      { id: 'sub_b1', name: 'General Science', theoryMax: 50, theoryPass: 18, practicalMax: 50, practicalPass: 18, creditHour: 4 },
      { id: 'sub_b2', name: 'Social Studies', theoryMax: 50, theoryPass: 18, practicalMax: 50, practicalPass: 18, creditHour: 4 }
    ],
    students: DEMO_STUDENTS_CLASS_B
  }
];

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'settings' | 'design'>('entry');
  const [showPreview, setShowPreview] = useState(false);
  
  // State
  const [config, setConfig] = useState<AppConfig>({
    schoolName: 'Greenwood High School',
    examName: 'Final Semester Examination',
    academicYear: '2082 BS',
    gradingRules: DEFAULT_GRADING_RULES
  });

  const [template, setTemplate] = useState<ReportTemplate>(DEFAULT_TEMPLATE);

  const [classes, setClasses] = useState<ClassGroup[]>(DEFAULT_CLASSES);
  const [activeClassId, setActiveClassId] = useState<string>(DEFAULT_CLASSES[0].id);
  
  // AI States
  const [generatingRemarkId, setGeneratingRemarkId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classAnalysis, setClassAnalysis] = useState<{ summary: string; recommendations: string[] } | null>(null);

  // Derived Active Class Data
  const activeClass = useMemo(() => classes.find(c => c.id === activeClassId) || classes[0], [classes, activeClassId]);

  // Handlers - Class Specific
  const handleUpdateStudents = (updatedStudents: Student[]) => {
    setClasses(prev => prev.map(c => c.id === activeClassId ? { ...c, students: updatedStudents } : c));
  };

  const handleGenerateRemark = async (studentId: string) => {
    const student = activeClass.students.find(s => s.id === studentId);
    if (!student) return;

    setGeneratingRemarkId(studentId);
    
    // Calculate basics for context
    const totalMax = activeClass.subjects.reduce((a, b) => a + b.theoryMax + b.practicalMax, 0);
    const totalScore = Object.values(student.marks).reduce((acc, mark: any) => acc + (mark.theory || 0) + (mark.practical || 0), 0);
    const pct = totalMax > 0 ? (totalScore / totalMax) * 100 : 0;
    const gradeRule = config.gradingRules.find(r => pct >= r.minPercentage) || config.gradingRules[config.gradingRules.length - 1];

    const remark = await generateStudentRemark(student, activeClass.subjects, pct, gradeRule.grade, gradeRule.gradePoint);
    
    const updatedStudents = activeClass.students.map(s => s.id === studentId ? { ...s, aiRemark: remark } : s);
    handleUpdateStudents(updatedStudents);
    setGeneratingRemarkId(null);
  };

  const handleClassAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeClassPerformance(activeClass.students, activeClass.subjects);
    setClassAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-700">
          <GraduationCap className="text-blue-400" size={32} />
          <div>
            <h1 className="font-bold text-xl tracking-tight">SmartMarks</h1>
            <p className="text-xs text-slate-400">Report Generator</p>
          </div>
        </div>

        {/* Class Switcher in Sidebar */}
        <div className="px-4 py-6">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Current Class</label>
          <div className="relative">
            <BookOpen className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <select 
              value={activeClassId}
              onChange={(e) => {
                setActiveClassId(e.target.value);
                setClassAnalysis(null); // Reset analysis on class switch
              }}
              className="w-full bg-slate-800 text-white border border-slate-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('entry')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'entry' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Users size={20} /> Data Entry
          </button>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} /> Analytics & AI
          </button>
          <button 
            onClick={() => setActiveTab('design')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'design' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Palette size={20} /> Template Designer
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Settings size={20} /> Configuration
          </button>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button 
            onClick={() => setShowPreview(true)}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-medium transition shadow-lg shadow-emerald-900/20"
          >
            <FileText size={20} /> Generate Reports
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              {activeTab === 'entry' && 'Student Marks Entry'}
              {activeTab === 'dashboard' && 'Class Analytics'}
              {activeTab === 'settings' && 'App Configuration'}
              {activeTab === 'design' && 'Template Customization'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Active Class: <strong className="text-blue-600">{activeClass.name}</strong> • {activeClass.students.length} Students • {activeClass.subjects.length} Subjects
            </p>
          </div>
          
          <div className="hidden md:block">
            <span className="bg-white px-4 py-2 rounded-full text-sm font-medium text-slate-600 shadow-sm border border-slate-200">
              {config.academicYear} • {config.examName}
            </span>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="max-w-7xl mx-auto">
          {activeTab === 'entry' && (
            <DataEntry 
              students={activeClass.students} 
              subjects={activeClass.subjects}
              gradingRules={config.gradingRules}
              onUpdateStudents={handleUpdateStudents}
              onGenerateRemarks={handleGenerateRemark}
              isGenerating={generatingRemarkId}
              className={activeClass.name}
            />
          )}

          {activeTab === 'dashboard' && (
            <Analytics 
              students={activeClass.students}
              subjects={activeClass.subjects}
              gradingRules={config.gradingRules}
              onGenerateAnalysis={handleClassAnalysis}
              analysisResult={classAnalysis}
              isAnalyzing={isAnalyzing}
            />
          )}

          {activeTab === 'design' && (
            <TemplateDesigner 
              template={template}
              config={config}
              activeClass={activeClass}
              onUpdateTemplate={setTemplate}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel 
              config={config} 
              classes={classes}
              activeClassId={activeClassId}
              onUpdateConfig={setConfig}
              onUpdateClasses={setClasses}
              onSetActiveClass={setActiveClassId}
            />
          )}
        </div>
      </main>

      {/* Print Preview Overlay */}
      {showPreview && (
        <MarksheetView 
          students={activeClass.students}
          subjects={activeClass.subjects}
          config={config}
          className={activeClass.name}
          onClose={() => setShowPreview(false)}
          template={template}
        />
      )}
    </div>
  );
}

export default App;