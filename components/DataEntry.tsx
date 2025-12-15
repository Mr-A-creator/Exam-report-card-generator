import React from 'react';
import { Student, Subject, GradingRule } from '../types';
import { Plus, Trash, Wand2 } from 'lucide-react';

interface DataEntryProps {
  students: Student[];
  subjects: Subject[];
  gradingRules: GradingRule[];
  onUpdateStudents: (students: Student[]) => void;
  onGenerateRemarks: (studentId: string) => void;
  isGenerating: string | null;
  className: string;
}

const DataEntry: React.FC<DataEntryProps> = ({ 
  students, 
  subjects, 
  gradingRules,
  onUpdateStudents, 
  onGenerateRemarks,
  isGenerating,
  className
}) => {

  const handleMarkChange = (studentId: string, subjectId: string, type: 'theory' | 'practical', value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    
    onUpdateStudents(students.map(s => {
      if (s.id === studentId) {
        const currentSubjectMarks = s.marks[subjectId] || { theory: 0, practical: 0 };
        return {
          ...s,
          marks: { 
            ...s.marks, 
            [subjectId]: { ...currentSubjectMarks, [type]: numValue }
          }
        };
      }
      return s;
    }));
  };

  const handleInfoChange = (studentId: string, field: 'name' | 'rollNumber', value: string) => {
    onUpdateStudents(students.map(s => s.id === studentId ? { ...s, [field]: value } : s));
  };

  const handleAttendanceChange = (studentId: string, field: 'present' | 'total', value: string) => {
    const numValue = value === '' ? 0 : parseInt(value);
    onUpdateStudents(students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          attendance: {
            present: 0,
            total: 0,
            ...s.attendance,
            [field]: numValue
          }
        };
      }
      return s;
    }));
  };

  const addStudent = () => {
    const newStudent: Student = {
      id: `stu_${Date.now()}`,
      name: '',
      rollNumber: '',
      marks: {},
      attendance: { present: 0, total: 0 }
    };
    // Initialize marks with 0
    subjects.forEach(s => newStudent.marks[s.id] = { theory: 0, practical: 0 });
    onUpdateStudents([...students, newStudent]);
  };

  const removeStudent = (id: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      onUpdateStudents(students.filter(s => s.id !== id));
    }
  };

  // Helper to get grade/point from total score
  const getGradeInfo = (score: number, maxMarks: number) => {
    const percentage = maxMarks > 0 ? (score / maxMarks) * 100 : 0;
    return gradingRules.find(r => percentage >= r.minPercentage) || gradingRules[gradingRules.length - 1];
  };

  const getRowTotal = (student: Student) => {
    return Object.values(student.marks).reduce((a, b) => a + (b.theory || 0) + (b.practical || 0), 0);
  };

  const getRowMaxTotal = () => {
    return subjects.reduce((a, b) => a + b.theoryMax + b.practicalMax, 0);
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-4 border-b flex justify-between items-center bg-slate-50">
        <div>
           <h2 className="text-xl font-bold text-slate-800">Marks Entry: <span className="text-blue-600">{className}</span></h2>
           <p className="text-xs text-slate-500 mt-1">Enter Theory and Practical marks. Grade Points are calculated automatically.</p>
        </div>
        <button 
          onClick={addStudent}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
        >
          <Plus size={18} /> Add Student
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-700 uppercase bg-slate-100 border-b">
            <tr>
              <th className="px-4 py-3 sticky left-0 bg-slate-100 z-10 w-12 text-center shadow-[1px_0_0_0_rgba(0,0,0,0.05)]">#</th>
              <th className="px-4 py-3 sticky left-12 bg-slate-100 z-10 w-48 shadow-[1px_0_0_0_rgba(0,0,0,0.05)]">Name</th>
              <th className="px-4 py-3 w-28">Roll No</th>
              <th className="px-4 py-3 w-32 text-center border-l bg-slate-50">Attendance (Present/Total)</th>
              {subjects.map(sub => (
                <th key={sub.id} className="px-2 py-3 min-w-[140px] text-center border-l bg-slate-50">
                  <div className="font-bold mb-1">{sub.name}</div>
                  <div className="flex text-[10px] justify-center gap-1">
                    <div className="w-14 bg-white border rounded px-1">
                      <div className="text-slate-500">TH Max</div>
                      <div className="font-bold">{sub.theoryMax}</div>
                    </div>
                    <div className="w-14 bg-white border rounded px-1">
                      <div className="text-slate-500">PR Max</div>
                      <div className="font-bold">{sub.practicalMax}</div>
                    </div>
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 w-24 text-center font-bold border-l">Total</th>
              <th className="px-4 py-3 w-24 text-center font-bold">AVG GP</th>
              <th className="px-4 py-3 w-32 text-center">AI Remark</th>
              <th className="px-4 py-3 w-16 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
               <tr>
                 <td colSpan={subjects.length + 8} className="text-center py-8 text-slate-500 italic">
                   No students in {className}. Click "Add Student" to begin.
                 </td>
               </tr>
            )}
            {students.map((student, index) => {
              const total = getRowTotal(student);
              const maxTotal = getRowMaxTotal();
              // Calculate Average Grade Point (GPA)
              let totalGP = 0;
              let subjectCount = 0;
              subjects.forEach(sub => {
                 const marks = student.marks[sub.id] || { theory: 0, practical: 0 };
                 const totalSubScore = marks.theory + marks.practical;
                 const maxSubScore = sub.theoryMax + sub.practicalMax;
                 totalGP += getGradeInfo(totalSubScore, maxSubScore).gradePoint;
                 subjectCount++;
              });
              const gpa = subjectCount > 0 ? (totalGP / subjectCount).toFixed(2) : "0.00";
              
              return (
                <tr key={student.id} className="border-b hover:bg-slate-50">
                  <td className="px-2 py-2 sticky left-0 bg-white group-hover:bg-slate-50 text-center text-slate-400 shadow-[1px_0_0_0_rgba(0,0,0,0.05)]">{index + 1}</td>
                  <td className="px-4 py-2 sticky left-12 bg-white group-hover:bg-slate-50 shadow-[1px_0_0_0_rgba(0,0,0,0.05)]">
                    <input 
                      type="text" 
                      value={student.name}
                      onChange={(e) => handleInfoChange(student.id, 'name', e.target.value)}
                      placeholder="Student Name"
                      className="w-full border-transparent focus:border-blue-500 border rounded px-2 py-1 bg-transparent font-medium"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input 
                      type="text" 
                      value={student.rollNumber}
                      onChange={(e) => handleInfoChange(student.id, 'rollNumber', e.target.value)}
                      placeholder="Roll No"
                      className="w-full border-transparent focus:border-blue-500 border rounded px-2 py-1 bg-transparent"
                    />
                  </td>
                  <td className="px-2 py-2 text-center border-l bg-slate-50/30">
                     <div className="flex justify-center gap-1">
                        <input 
                           type="number" 
                           value={student.attendance?.present || ''} 
                           onChange={(e) => handleAttendanceChange(student.id, 'present', e.target.value)}
                           className="w-12 text-center border rounded px-1 py-1 text-xs"
                           placeholder="Pres"
                        />
                        <span className="text-slate-400">/</span>
                        <input 
                           type="number" 
                           value={student.attendance?.total || ''} 
                           onChange={(e) => handleAttendanceChange(student.id, 'total', e.target.value)}
                           className="w-12 text-center border rounded px-1 py-1 text-xs"
                           placeholder="Tot"
                        />
                     </div>
                  </td>
                  {subjects.map(sub => {
                    const marks = student.marks[sub.id] || { theory: 0, practical: 0 };
                    const isThFail = marks.theory < sub.theoryPass;
                    const isPrFail = marks.practical < sub.practicalPass;

                    return (
                      <td key={sub.id} className="px-2 py-2 text-center border-l">
                        <div className="flex justify-center gap-1">
                          <input 
                            type="number"
                            min="0"
                            max={sub.theoryMax}
                            value={marks.theory || 0}
                            onChange={(e) => handleMarkChange(student.id, sub.id, 'theory', e.target.value)}
                            placeholder="TH"
                            className={`w-14 text-center border rounded px-1 py-1 focus:ring-1 focus:ring-blue-500 text-xs font-medium ${isThFail ? 'text-red-600 bg-red-50 border-red-200' : 'text-slate-700'}`}
                            title={`Theory Max: ${sub.theoryMax}`}
                          />
                          <input 
                            type="number"
                            min="0"
                            max={sub.practicalMax}
                            value={marks.practical || 0}
                            onChange={(e) => handleMarkChange(student.id, sub.id, 'practical', e.target.value)}
                            placeholder="PR"
                            className={`w-14 text-center border rounded px-1 py-1 focus:ring-1 focus:ring-blue-500 text-xs font-medium ${isPrFail ? 'text-red-600 bg-red-50 border-red-200' : 'text-slate-700 bg-slate-50'}`}
                            title={`Practical Max: ${sub.practicalMax}`}
                          />
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-4 py-2 text-center font-bold text-slate-700 border-l bg-slate-50/50">
                    {total}
                  </td>
                  <td className="px-4 py-2 text-center font-bold text-blue-600 bg-slate-50/50">
                    {gpa}
                  </td>
                  <td className="px-4 py-2 text-center">
                     <button
                        onClick={() => onGenerateRemarks(student.id)}
                        disabled={isGenerating === student.id}
                        className={`p-2 rounded-full hover:bg-purple-100 transition ${student.aiRemark ? 'text-purple-600' : 'text-slate-400'}`}
                        title={student.aiRemark || "Generate AI Remark"}
                     >
                       <Wand2 size={18} className={isGenerating === student.id ? "animate-spin" : ""} />
                     </button>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <button 
                      onClick={() => removeStudent(student.id)}
                      className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50"
                    >
                      <Trash size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataEntry;