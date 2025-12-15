import React, { useState } from 'react';
import { AppConfig, Subject, GradingRule, ClassGroup, DEFAULT_GRADING_RULES } from '../types';
import { Plus, Trash2, Save, School, GraduationCap, Edit2 } from 'lucide-react';

interface SettingsPanelProps {
  config: AppConfig;
  classes: ClassGroup[];
  activeClassId: string;
  onUpdateConfig: (config: AppConfig) => void;
  onUpdateClasses: (classes: ClassGroup[]) => void;
  onSetActiveClass: (id: string) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  config, 
  classes, 
  activeClassId,
  onUpdateConfig, 
  onUpdateClasses,
  onSetActiveClass
}) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  // We edit classes in place, but need local state for the active class's subjects to be edited smoothly
  const [localClasses, setLocalClasses] = useState<ClassGroup[]>(classes);

  const activeClass = localClasses.find(c => c.id === activeClassId);

  // -- Class Management --
  const addClass = () => {
    const newClass: ClassGroup = {
      id: `class_${Date.now()}`,
      name: `Class ${localClasses.length + 1}`,
      subjects: [
         { id: `sub_1_${Date.now()}`, name: 'Mathematics', theoryMax: 75, theoryPass: 30, practicalMax: 25, practicalPass: 10, creditHour: 4 },
         { id: `sub_2_${Date.now()}`, name: 'English', theoryMax: 75, theoryPass: 30, practicalMax: 25, practicalPass: 10, creditHour: 4 }
      ],
      students: []
    };
    setLocalClasses([...localClasses, newClass]);
    onSetActiveClass(newClass.id); // Switch to new class
  };

  const removeClass = (id: string) => {
    if (localClasses.length <= 1) {
      alert("You must have at least one class.");
      return;
    }
    if (confirm("Delete this class and all its student data?")) {
      const newClasses = localClasses.filter(c => c.id !== id);
      setLocalClasses(newClasses);
      if (activeClassId === id) {
        onSetActiveClass(newClasses[0].id);
      }
    }
  };

  const renameClass = (id: string, newName: string) => {
    setLocalClasses(localClasses.map(c => c.id === id ? { ...c, name: newName } : c));
  };

  // -- Subject Management (Active Class) --
  const handleSubjectChange = (subjectId: string, field: keyof Subject, value: string | number) => {
    if (!activeClass) return;
    const updatedSubjects = activeClass.subjects.map(s => 
      s.id === subjectId ? { ...s, [field]: value } : s
    );
    updateActiveClassSubjects(updatedSubjects);
  };

  const addSubject = () => {
    if (!activeClass) return;
    const newSubject: Subject = { 
      id: `sub_${Date.now()}`, 
      name: 'New Subject', 
      theoryMax: 75, 
      theoryPass: 30,
      practicalMax: 25,
      practicalPass: 10,
      creditHour: 4
    };
    updateActiveClassSubjects([...activeClass.subjects, newSubject]);
  };

  const removeSubject = (subjectId: string) => {
    if (!activeClass) return;
    updateActiveClassSubjects(activeClass.subjects.filter(s => s.id !== subjectId));
  };

  const updateActiveClassSubjects = (subjects: Subject[]) => {
    setLocalClasses(localClasses.map(c => 
      c.id === activeClassId ? { ...c, subjects } : c
    ));
  };

  // -- Grading Rules Management --
  const handleGradingRuleChange = (index: number, field: keyof GradingRule, value: string | number) => {
    const newRules = [...localConfig.gradingRules];
    newRules[index] = { ...newRules[index], [field]: value };
    // sort by minPercentage descending to ensure logic works
    newRules.sort((a, b) => b.minPercentage - a.minPercentage);
    setLocalConfig({ ...localConfig, gradingRules: newRules });
  };

  const addGradingRule = () => {
    const newRule: GradingRule = { minPercentage: 0, grade: 'N', gradePoint: 0, label: 'New', color: 'text-gray-500' };
    setLocalConfig({ ...localConfig, gradingRules: [...localConfig.gradingRules, newRule].sort((a,b) => b.minPercentage - a.minPercentage) });
  };

  const removeGradingRule = (index: number) => {
    const newRules = localConfig.gradingRules.filter((_, i) => i !== index);
    setLocalConfig({ ...localConfig, gradingRules: newRules });
  };

  const saveSettings = () => {
    onUpdateConfig(localConfig);
    onUpdateClasses(localClasses);
    alert("Settings saved successfully!");
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 max-w-5xl mx-auto space-y-10">
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="text-2xl font-bold text-slate-800">Configuration</h2>
        <button
          onClick={saveSettings}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Save size={18} /> Save All Changes
        </button>
      </div>

      {/* 1. Global School Info */}
      <section>
        <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
          <School size={20} /> Institution Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Institution Name</label>
            <input
              type="text"
              className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={localConfig.schoolName}
              onChange={(e) => setLocalConfig({ ...localConfig, schoolName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Report Title</label>
            <input
              type="text"
              className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={localConfig.examName}
              onChange={(e) => setLocalConfig({ ...localConfig, examName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Academic Year</label>
            <input
              type="text"
              className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={localConfig.academicYear}
              onChange={(e) => setLocalConfig({ ...localConfig, academicYear: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* 2. Grading Rules */}
      <section className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
          <GraduationCap size={20} /> Grading System & Grade Points
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left bg-white rounded-lg overflow-hidden border">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b">
              <tr>
                <th className="p-3">Grade Name</th>
                <th className="p-3">Min %</th>
                <th className="p-3">Grade Point</th>
                <th className="p-3">Label/Remark</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {localConfig.gradingRules.map((rule, idx) => (
                <tr key={idx} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="p-2">
                    <input type="text" value={rule.grade} onChange={e => handleGradingRuleChange(idx, 'grade', e.target.value)} className="w-full border rounded p-1" />
                  </td>
                  <td className="p-2">
                    <input type="number" value={rule.minPercentage} onChange={e => handleGradingRuleChange(idx, 'minPercentage', parseFloat(e.target.value))} className="w-20 border rounded p-1" />
                  </td>
                  <td className="p-2">
                    <input type="number" step="0.1" value={rule.gradePoint} onChange={e => handleGradingRuleChange(idx, 'gradePoint', parseFloat(e.target.value))} className="w-20 border rounded p-1" />
                  </td>
                  <td className="p-2">
                    <input type="text" value={rule.label} onChange={e => handleGradingRuleChange(idx, 'label', e.target.value)} className="w-full border rounded p-1" />
                  </td>
                  <td className="p-2 text-center">
                    <button onClick={() => removeGradingRule(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={addGradingRule} className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
            <Plus size={16} /> Add Grading Rule
          </button>
        </div>
      </section>

      {/* 3. Class & Subject Config */}
      <section className="border-t pt-6">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
             <Edit2 size={20} /> Class-wise Subjects
           </h3>
           <div className="flex gap-2">
             <select 
               value={activeClassId}
               onChange={(e) => onSetActiveClass(e.target.value)}
               className="border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-sm font-medium"
             >
               {localClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
             </select>
             <button onClick={addClass} className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-slate-900 flex items-center gap-1">
               <Plus size={14} /> New Class
             </button>
           </div>
        </div>
        
        {activeClass ? (
          <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-xl overflow-x-auto">
            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-semibold text-slate-600">Class Name:</label>
              <input 
                type="text" 
                value={activeClass.name}
                onChange={(e) => renameClass(activeClass.id, e.target.value)}
                className="border border-blue-200 rounded px-3 py-1.5 font-bold text-blue-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button onClick={() => removeClass(activeClass.id)} className="text-red-400 hover:text-red-600 ml-auto" title="Delete Class">
                 <Trash2 size={18} />
              </button>
            </div>

            <div className="mb-4 flex justify-between items-end">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Subjects for {activeClass.name}</h4>
              <button onClick={addSubject} className="text-xs bg-white border border-blue-200 text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-50 font-medium flex items-center gap-1 shadow-sm">
                <Plus size={14} /> Add Subject
              </button>
            </div>
            
            <div className="grid gap-3 min-w-[600px]">
              {activeClass.subjects.map((sub) => (
                <div key={sub.id} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                  <div className="w-full md:w-auto md:flex-1">
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">Subject Name</label>
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => handleSubjectChange(sub.id, 'name', e.target.value)}
                      className="w-full border-b border-slate-200 focus:border-blue-500 outline-none py-1 text-sm font-medium"
                    />
                  </div>
                  <div className="w-20">
                     <label className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">Theory FM</label>
                     <input
                      type="number"
                      value={sub.theoryMax}
                      onChange={(e) => handleSubjectChange(sub.id, 'theoryMax', parseInt(e.target.value) || 0)}
                      className="w-full border rounded p-1 text-sm bg-slate-50"
                    />
                  </div>
                  <div className="w-20">
                     <label className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5 text-red-400">Theory PM</label>
                     <input
                      type="number"
                      value={sub.theoryPass}
                      onChange={(e) => handleSubjectChange(sub.id, 'theoryPass', parseInt(e.target.value) || 0)}
                      className="w-full border rounded p-1 text-sm bg-slate-50"
                    />
                  </div>
                  <div className="w-20">
                     <label className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5">Prac FM</label>
                     <input
                      type="number"
                      value={sub.practicalMax}
                      onChange={(e) => handleSubjectChange(sub.id, 'practicalMax', parseInt(e.target.value) || 0)}
                      className="w-full border rounded p-1 text-sm bg-yellow-50"
                    />
                  </div>
                  <div className="w-20">
                     <label className="block text-[10px] text-slate-400 uppercase font-bold mb-0.5 text-red-400">Prac PM</label>
                     <input
                      type="number"
                      value={sub.practicalPass}
                      onChange={(e) => handleSubjectChange(sub.id, 'practicalPass', parseInt(e.target.value) || 0)}
                      className="w-full border rounded p-1 text-sm bg-yellow-50"
                    />
                  </div>
                  <button 
                    onClick={() => removeSubject(sub.id)}
                    className="text-slate-300 hover:text-red-500 p-2 ml-2"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-10 text-slate-400">No class selected</div>
        )}
      </section>
    </div>
  );
};

export default SettingsPanel;