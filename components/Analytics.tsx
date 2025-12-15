import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Student, Subject, GradingRule } from '../types';
import { BrainCircuit, Loader2 } from 'lucide-react';

interface AnalyticsProps {
  students: Student[];
  subjects: Subject[];
  gradingRules: GradingRule[];
  onGenerateAnalysis: () => void;
  analysisResult: { summary: string; recommendations: string[] } | null;
  isAnalyzing: boolean;
}

const Analytics: React.FC<AnalyticsProps> = ({ 
  students, 
  subjects, 
  gradingRules, 
  onGenerateAnalysis, 
  analysisResult, 
  isAnalyzing 
}) => {
  
  // Prepare Subject Averages Data
  const subjectAverages = subjects.map(sub => {
    const totalScore = students.reduce((acc, curr) => {
      const m = curr.marks[sub.id] || { theory: 0, practical: 0 };
      return acc + (m.theory + m.practical);
    }, 0);
    
    const avg = students.length > 0 ? totalScore / students.length : 0;
    const max = sub.theoryMax + sub.practicalMax;
    const percentage = max > 0 ? (avg / max) * 100 : 0;
    return {
      name: sub.name,
      average: parseFloat(percentage.toFixed(1))
    };
  });

  // Prepare Grade Distribution Data
  const gradeCounts: Record<string, number> = {};
  gradingRules.forEach(r => gradeCounts[r.grade] = 0);

  students.forEach(stu => {
    const totalMax = subjects.reduce((a, b) => a + b.theoryMax + b.practicalMax, 0);
    const totalScore = Object.values(stu.marks).reduce((acc, mark: any) => acc + (mark.theory || 0) + (mark.practical || 0), 0);
    const pct = totalMax > 0 ? (totalScore / totalMax) * 100 : 0;
    const grade = gradingRules.find(r => pct >= r.minPercentage)?.grade || 'F';
    gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;
  });

  const pieData = Object.entries(gradeCounts)
    .filter(([_, count]) => count > 0)
    .map(([name, value]) => ({ name, value }));

  const COLORS = ['#10B981', '#3B82F6', '#6366F1', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Subject Performance Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Subject Averages (%)</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectAverages}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="average" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Avg Score %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Grade Distribution</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <BrainCircuit size={24} />
             </div>
             <div>
               <h3 className="text-lg font-bold text-slate-900">AI Class Insights</h3>
               <p className="text-sm text-slate-500">Powered by Gemini 2.5 Flash</p>
             </div>
          </div>
          <button
            onClick={onGenerateAnalysis}
            disabled={isAnalyzing || students.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 disabled:opacity-50"
          >
            {isAnalyzing ? <Loader2 className="animate-spin" size={16}/> : "Analyze Performance"}
          </button>
        </div>

        {analysisResult ? (
          <div className="space-y-4 animate-in fade-in duration-500">
            <div className="bg-white p-4 rounded border border-indigo-100">
              <h4 className="font-semibold text-indigo-900 mb-2">Summary</h4>
              <p className="text-slate-700 leading-relaxed">{analysisResult.summary}</p>
            </div>
            <div className="bg-white p-4 rounded border border-indigo-100">
              <h4 className="font-semibold text-indigo-900 mb-2">Teaching Recommendations</h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {analysisResult.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            {students.length > 0 
              ? "Click 'Analyze Performance' to get AI-driven insights about the class."
              : "Add students and marks to enable analysis."}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;