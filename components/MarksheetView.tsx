import React, { useState, useEffect, useMemo } from 'react';
import { Student, Subject, AppConfig, GradingRule, ReportTemplate } from '../types';
import { Printer, X, LayoutTemplate, ChevronDown } from 'lucide-react';

interface MarksheetViewProps {
  students: Student[];
  subjects: Subject[];
  config: AppConfig;
  className: string;
  onClose: () => void;
  mode?: 'modal' | 'preview'; // Modal is default (full screen), Preview is for designer
  template?: ReportTemplate;
}

const MarksheetView: React.FC<MarksheetViewProps> = ({ 
  students, 
  subjects, 
  config, 
  className, 
  onClose,
  mode = 'modal',
  template
}) => {
  
  // Default template if not provided (fallback)
  const defaultTemplate: ReportTemplate = useMemo(() => ({
    themeColor: '#2563eb',
    layoutStyle: 'modern',
    logoUrl: '',
    schoolAddress: '',
    headerAlignment: 'center',
    showGradingScale: true,
    showRemarks: true,
    showAttendance: false,
    signatureText: 'Class Teacher Signature',
    fontFamily: 'sans'
  }), []);

  const baseTemplate = template || defaultTemplate;

  // Local state to allow switching layouts in the Modal view
  const [activeLayout, setActiveLayout] = useState<ReportTemplate['layoutStyle']>(baseTemplate.layoutStyle);

  // Sync state if prop changes (e.g. from Designer)
  useEffect(() => {
    setActiveLayout(baseTemplate.layoutStyle);
  }, [baseTemplate.layoutStyle]);

  // Derived effective template
  const tmpl = useMemo(() => ({
    ...baseTemplate,
    layoutStyle: activeLayout
  }), [baseTemplate, activeLayout]);

  const getGrade = (percentage: number): GradingRule => {
    return config.gradingRules.find(r => percentage >= r.minPercentage) || config.gradingRules[config.gradingRules.length - 1];
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate Ranks
  const studentRanks = useMemo(() => {
    const studentGPAs = students.map(student => {
       let totalGP = 0;
       subjects.forEach(sub => {
         const marks = student.marks[sub.id] || { theory: 0, practical: 0 };
         const subTotal = marks.theory + marks.practical;
         const subMax = sub.theoryMax + sub.practicalMax;
         const subPct = subMax > 0 ? (subTotal / subMax) * 100 : 0;
         totalGP += getGrade(subPct).gradePoint;
       });
       const avgGP = subjects.length > 0 ? totalGP / subjects.length : 0;
       return { id: student.id, gpa: avgGP };
    });

    // Sort descending by GPA
    studentGPAs.sort((a, b) => b.gpa - a.gpa);

    // Map ID to Rank
    const ranks: Record<string, number> = {};
    studentGPAs.forEach((item, index) => {
      ranks[item.id] = index + 1;
    });
    return ranks;
  }, [students, subjects, config.gradingRules]);


  const containerClasses = mode === 'modal' 
    ? "fixed inset-0 bg-slate-900/50 z-50 overflow-y-auto backdrop-blur-sm print:bg-white print:overflow-visible print:absolute print:inset-auto" 
    : "w-full h-full";

  const wrapperClasses = mode === 'modal'
    ? "p-8 print:p-0 flex flex-col gap-8 items-center print:block"
    : "w-full h-full flex justify-center";

  // -- Dynamic Styles --
  const fontClass = tmpl.fontFamily === 'serif' ? 'font-serif' : tmpl.fontFamily === 'mono' ? 'font-mono' : 'font-sans';
  const isOfficial = tmpl.layoutStyle === 'official';
  const paperBg = isOfficial ? 'bg-[#fefce8] print:bg-[#fefce8]' : 'bg-white';
  const headerAlignClass = tmpl.headerAlignment === 'left' ? 'text-left items-start' : tmpl.headerAlignment === 'right' ? 'text-right items-end' : 'text-center items-center';

  return (
    <div className={containerClasses}>
      
      {/* Action Bar - Hidden on Print & Preview Mode */}
      {mode === 'modal' && (
        <div className="sticky top-0 bg-white shadow-md p-4 flex flex-col md:flex-row justify-between items-center gap-4 no-print z-50">
          <h2 className="text-xl font-bold text-slate-800">Preview Marksheets - {className} ({students.length})</h2>
          
          <div className="flex items-center gap-4">
            
            {/* Layout Switcher */}
            <div className="relative group">
               <div className="flex items-center gap-2 bg-slate-100 border border-slate-300 px-3 py-2 rounded-lg cursor-pointer hover:bg-slate-200 transition">
                 <LayoutTemplate size={18} className="text-slate-500" />
                 <span className="text-sm font-semibold text-slate-700">Layout:</span>
                 <select 
                    value={activeLayout}
                    onChange={(e) => setActiveLayout(e.target.value as any)}
                    className="bg-transparent text-sm font-bold text-slate-900 outline-none cursor-pointer appearance-none pr-6"
                 >
                   <option value="modern">Modern Design</option>
                   <option value="classic">Classic Border</option>
                   <option value="minimal">Minimalist</option>
                   <option value="official">Official (Nepal)</option>
                 </select>
                 <ChevronDown size={14} className="absolute right-3 text-slate-500 pointer-events-none" />
               </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

            <div className="flex gap-2">
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium shadow-sm"
              >
                <Printer size={18} /> Print
              </button>
              <button 
                onClick={onClose}
                className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition font-medium shadow-sm"
              >
                <X size={18} /> Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={wrapperClasses}>
        {students.map((student) => {
          const totalMarks = Object.values(student.marks).reduce((acc, mark: any) => acc + (mark.theory || 0) + (mark.practical || 0), 0);
          const maxTotal = subjects.reduce((a, b) => a + b.theoryMax + b.practicalMax, 0);
          const percentage = maxTotal > 0 ? (totalMarks / maxTotal) * 100 : 0;
          const overallGrade = getGrade(percentage);
          const rank = studentRanks[student.id];

          // Calculate Totals for Footer (Official Mode)
          const totalTheoryObt = Object.values(student.marks).reduce((acc, mark: any) => acc + (mark.theory || 0), 0);
          const totalTheoryMax = subjects.reduce((a, b) => a + b.theoryMax, 0);
          const totalTheoryPct = totalTheoryMax > 0 ? (totalTheoryObt / totalTheoryMax) * 100 : 0;
          const totalTheoryGrade = getGrade(totalTheoryPct).grade;

          const totalPracticalObt = Object.values(student.marks).reduce((acc, mark: any) => acc + (mark.practical || 0), 0);
          const totalPracticalMax = subjects.reduce((a, b) => a + b.practicalMax, 0);
          const totalPracticalPct = totalPracticalMax > 0 ? (totalPracticalObt / totalPracticalMax) * 100 : 0;
          const totalPracticalGrade = getGrade(totalPracticalPct).grade;

          let totalGP = 0;
          let hasFailed = false;
          subjects.forEach(sub => {
            const marks = student.marks[sub.id] || { theory: 0, practical: 0 };
            const subTotal = marks.theory + marks.practical;
            const subMax = sub.theoryMax + sub.practicalMax;
            
            if (marks.theory < sub.theoryPass || marks.practical < sub.practicalPass) hasFailed = true;
            
            const subPct = subMax > 0 ? (subTotal / subMax) * 100 : 0;
            totalGP += getGrade(subPct).gradePoint;
          });
          const avgGP = subjects.length > 0 ? (totalGP / subjects.length).toFixed(2) : "0.00";
          const finalResult = hasFailed ? "FAIL" : "PASS";

          return (
            <div 
              key={student.id} 
              className={`${paperBg} w-[210mm] min-h-[297mm] p-8 print:shadow-none print:w-full print:min-h-0 print:h-screen print:break-after-page box-border relative flex flex-col ${fontClass} ${mode === 'modal' ? 'shadow-xl' : ''}`}
              style={{
                borderColor: tmpl.layoutStyle === 'classic' || isOfficial ? '#000' : 'transparent',
                borderWidth: tmpl.layoutStyle === 'classic' || isOfficial ? '2px' : '0'
              }}
            >
              
              {/* === OFFICIAL LAYOUT HEADER === */}
              {isOfficial ? (
                <div className="mb-6 relative">
                   <div className="flex items-start justify-center mb-2">
                      {tmpl.logoUrl && (
                        <div className="absolute left-0 top-0">
                           <img src={tmpl.logoUrl} alt="Logo" className="h-24 w-24 object-contain" />
                        </div>
                      )}
                      <div className="text-center w-full px-20">
                         <h1 className="text-3xl font-bold uppercase font-serif text-slate-900 tracking-wide mb-1">{config.schoolName}</h1>
                         {tmpl.schoolAddress && <p className="text-sm font-semibold text-slate-700 whitespace-pre-line">{tmpl.schoolAddress}</p>}
                         <h2 className="text-xl font-bold uppercase mt-4 underline decoration-2 underline-offset-4">MARK SHEET</h2>
                         <h3 className="text-md font-bold uppercase mt-2">{config.examName}</h3>
                      </div>
                   </div>

                   <div className="mt-8 text-sm font-bold text-slate-900 uppercase space-y-2">
                      <div className="flex justify-between items-center">
                         <div className="flex gap-2">
                           <span className="w-48">THE GRADE (S) SECURED BY:</span>
                           <span className="border-b border-black border-dotted px-2 min-w-[200px]">{student.name}</span>
                         </div>
                         <div className="flex gap-2">
                           <span>SYMBOL NO.:</span>
                           <span className="border-b border-black border-dotted px-2 min-w-[80px]">{student.rollNumber}</span>
                         </div>
                      </div>
                      <div className="flex justify-between items-center">
                         <div className="flex gap-2">
                           <span className="w-32">DATE OF BIRTH:</span>
                           <span className="border-b border-black border-dotted px-2 min-w-[150px]">-</span>
                         </div>
                         <div className="flex gap-2">
                           <span>GRADE:</span>
                           <span className="border-b border-black border-dotted px-2 min-w-[80px]">{className}</span>
                         </div>
                      </div>
                      {/* Attendance Display for Official */}
                      {tmpl.showAttendance && (
                         <div className="flex justify-between items-center">
                            <div className="flex gap-2">
                              <span className="w-32">ATTENDANCE:</span>
                              <span className="border-b border-black border-dotted px-2 min-w-[150px]">
                                {student.attendance?.present ? `${student.attendance.present} / ${student.attendance.total}` : '___ / ___'}
                              </span>
                            </div>
                            <div className="flex gap-2 invisible">
                              {/* Spacer */}
                              <span>HIDDEN</span>
                              <span className="border-b border-black border-dotted px-2 min-w-[80px]"></span>
                            </div>
                         </div>
                      )}
                   </div>
                </div>
              ) : (
              /* === STANDARD HEADER === */
                <div className={`flex flex-col border-b-2 pb-6 mb-8 ${headerAlignClass}`} style={{ borderColor: tmpl.themeColor }}>
                  {tmpl.logoUrl && (
                    <img src={tmpl.logoUrl} alt="School Logo" className="h-24 w-auto mb-4 object-contain" />
                  )}
                  <h1 className="text-3xl font-bold uppercase tracking-wide" style={{ color: tmpl.themeColor }}>{config.schoolName}</h1>
                  {tmpl.schoolAddress && <p className="text-slate-500 mt-1 text-sm whitespace-pre-line">{tmpl.schoolAddress}</p>}
                  
                  <div className="mt-4 flex gap-2">
                    <span className="px-4 py-1 rounded-full font-medium border" style={{ borderColor: tmpl.themeColor, color: tmpl.themeColor }}>
                      {config.academicYear}
                    </span>
                    <span className="bg-slate-100 px-4 py-1 rounded-full text-slate-800 font-medium">{config.examName}</span>
                  </div>
                </div>
              )}

              {/* === STANDARD STUDENT DETAILS (Hidden for Official) === */}
              {!isOfficial && (
                <div className={`grid grid-cols-2 gap-8 mb-8 text-lg ${tmpl.layoutStyle === 'minimal' ? 'border-b pb-8' : ''}`}>
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-500 text-sm uppercase font-semibold tracking-wider">Student Name</span>
                    <span className="font-bold text-slate-900">{student.name || 'N/A'}</span>
                  </div>
                  <div className="flex flex-col gap-1 text-right">
                    <span className="text-slate-500 text-sm uppercase font-semibold tracking-wider">Roll Number</span>
                    <span className="font-bold text-slate-900">{student.rollNumber || 'N/A'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-500 text-sm uppercase font-semibold tracking-wider">Class</span>
                    <span className="font-bold text-slate-900">{className}</span>
                  </div>
                </div>
              )}

              {/* === MARKS TABLE === */}
              <div className="mb-4 flex-grow overflow-x-auto">
                <table className={`w-full text-sm ${isOfficial ? 'border-collapse border border-black' : (tmpl.layoutStyle === 'classic' ? 'border border-black' : 'border-collapse')}`}>
                  <thead>
                    <tr 
                      className={`uppercase ${isOfficial ? 'bg-transparent text-slate-900 text-xs text-center' : (tmpl.layoutStyle === 'modern' ? 'text-white text-sm' : 'text-slate-800 border-b border-black text-sm')}`}
                      style={{ backgroundColor: !isOfficial && tmpl.layoutStyle === 'modern' ? tmpl.themeColor : 'transparent' }}
                    >
                      {/* SN Column */}
                      <th rowSpan={isOfficial ? 2 : 1} className={`py-2 px-2 font-bold ${isOfficial ? 'border border-black w-10 align-middle' : 'text-left pl-4'}`}>SN</th>
                      
                      {/* Subject Column */}
                      <th rowSpan={isOfficial ? 2 : 1} className={`py-2 px-2 font-bold ${isOfficial ? 'border border-black text-left align-middle' : 'text-left'}`}>Subject</th>
                      
                      {/* Credit Hour (Official Only) */}
                      {isOfficial && <th rowSpan={2} className="py-2 px-2 font-bold border border-black w-16 align-middle">Credit Hour</th>}
                      
                      {/* Theory / Internal Group Headers (Official Only) */}
                      {isOfficial ? (
                        <>
                          <th colSpan={2} className="py-2 px-2 font-bold border border-black">THEORY</th>
                          <th colSpan={2} className="py-2 px-2 font-bold border border-black">INTERNAL</th>
                          <th colSpan={2} className="py-2 px-2 font-bold border border-black align-middle">TH RESULT</th>
                          <th colSpan={2} className="py-2 px-2 font-bold border border-black align-middle">IN RESULT</th>
                          <th colSpan={2} className="py-2 px-2 font-bold border border-black align-middle">FINAL</th>
                        </>
                      ) : (
                        <>
                           <th className="py-2 px-2 font-bold text-right">Max Marks</th>
                           <th className="py-2 px-2 font-bold text-right">Pass Marks</th>
                           <th className="py-2 px-2 font-bold text-right">Obtained</th>
                           <th className="py-2 px-2 font-bold text-center">Grade Point</th>
                           <th className="py-2 px-2 font-bold text-center pr-4">Grade</th>
                        </>
                      )}
                    </tr>
                    
                    {/* Sub-header row for Official */}
                    {isOfficial && (
                       <tr className="uppercase text-slate-900 text-[10px] text-center bg-transparent">
                          <th className="py-1 px-1 font-bold border border-black">Full Marks</th>
                          <th className="py-1 px-1 font-bold border border-black">Pass Marks</th>
                          <th className="py-1 px-1 font-bold border border-black">Full Marks</th>
                          <th className="py-1 px-1 font-bold border border-black">Pass Marks</th>
                          {/* TH Result */}
                          <th className="py-1 px-1 font-bold border border-black w-12">GR</th>
                          <th className="py-1 px-1 font-bold border border-black w-12">GP</th>
                          {/* IN Result */}
                          <th className="py-1 px-1 font-bold border border-black w-12">GR</th>
                          <th className="py-1 px-1 font-bold border border-black w-12">GP</th>
                          {/* Final Result */}
                          <th className="py-1 px-1 font-bold border border-black w-12">GR</th>
                          <th className="py-1 px-1 font-bold border border-black w-12">GP</th>
                       </tr>
                    )}
                  </thead>
                  
                  <tbody>
                    {subjects.map((sub, idx) => {
                      const marks = student.marks[sub.id] || { theory: 0, practical: 0 };
                      const totalSub = marks.theory + marks.practical;
                      const maxSub = sub.theoryMax + sub.practicalMax;
                      const subPercentage = maxSub > 0 ? (totalSub / maxSub) * 100 : 0;
                      const subGrade = getGrade(subPercentage);
                      
                      // Calculate individual component grades and GPs
                      const thPct = sub.theoryMax > 0 ? (marks.theory / sub.theoryMax) * 100 : 0;
                      const thGrade = getGrade(thPct);
                      
                      const prPct = sub.practicalMax > 0 ? (marks.practical / sub.practicalMax) * 100 : 0;
                      const prGrade = getGrade(prPct);

                      const isThFail = marks.theory < sub.theoryPass;
                      const isPrFail = marks.practical < sub.practicalPass;
                      const isFail = isThFail || isPrFail;
                      
                      const rowBg = !isOfficial && tmpl.layoutStyle === 'modern' && idx % 2 !== 0 ? 'bg-slate-50' : 'bg-transparent';
                      const borderClass = isOfficial ? 'border border-black' : (tmpl.layoutStyle === 'classic' ? 'border border-black' : 'border-b border-slate-100');
                      const textClass = isOfficial ? 'text-slate-900 font-semibold text-center' : 'text-slate-800';

                      return (
                        <tr key={sub.id} className={`${rowBg}`}>
                          <td className={`py-2 px-2 text-center ${borderClass}`}>{idx + 1}</td>
                          <td className={`py-2 px-2 ${isOfficial ? 'text-left uppercase font-bold text-slate-800' : 'pl-4 font-medium'} ${borderClass}`}>{sub.name}</td>
                          
                          {/* Credit Hour */}
                          {isOfficial && <td className={`py-2 px-2 text-center ${borderClass}`}>{sub.creditHour || 4}</td>}

                          {isOfficial ? (
                            <>
                              {/* Theory Full & Pass */}
                              <td className={`py-2 px-2 text-center ${borderClass}`}>{sub.theoryMax}</td>
                              <td className={`py-2 px-2 text-center ${borderClass}`}>{sub.theoryPass}</td>
                              
                              {/* Practical Full & Pass */}
                              <td className={`py-2 px-2 text-center ${borderClass}`}>{sub.practicalMax}</td>
                              <td className={`py-2 px-2 text-center ${borderClass}`}>{sub.practicalPass}</td>
                              
                              {/* TH Result */}
                              <td className={`py-2 px-2 text-center font-bold ${borderClass} ${isThFail ? 'text-red-600' : ''}`}>{thGrade.grade}</td>
                              <td className={`py-2 px-2 text-center font-bold ${borderClass}`}>{thGrade.gradePoint}</td>
                              
                              {/* IN Result */}
                              <td className={`py-2 px-2 text-center font-bold ${borderClass} ${isPrFail ? 'text-red-600' : ''}`}>{prGrade.grade}</td>
                              <td className={`py-2 px-2 text-center font-bold ${borderClass}`}>{prGrade.gradePoint}</td>

                              {/* Final Result */}
                              <td className={`py-2 px-2 text-center font-bold ${borderClass}`}>{subGrade.grade}</td>
                              <td className={`py-2 px-2 text-center font-bold ${borderClass}`}>{subGrade.gradePoint}</td>
                            </>
                          ) : (
                            <>
                              <td className={`py-2 px-2 text-right ${borderClass}`}>{maxSub}</td>
                              <td className={`py-2 px-2 text-right ${borderClass}`}>{sub.theoryPass + sub.practicalPass}</td>
                              <td className={`py-2 px-2 text-right font-bold ${borderClass} ${isFail ? 'text-red-600' : ''}`}>{totalSub}</td>
                              <td className={`py-2 px-2 text-center ${borderClass}`}>{subGrade.gradePoint}</td>
                              <td className={`py-2 px-2 text-center font-bold ${borderClass}`}>{subGrade.grade}</td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className={`${isOfficial ? 'border border-black font-bold uppercase bg-transparent' : (tmpl.layoutStyle === 'classic' ? 'border-t border-black' : 'bg-slate-100')}`}>
                      <td colSpan={isOfficial ? 3 : 1} className={`py-3 pl-4 ${isOfficial ? 'border border-black text-center' : 'font-bold text-slate-800'}`}>Total</td>
                      
                      {isOfficial ? (
                        <>
                           {/* Empty Cells for Full/Pass breakdown in footer or Sum them? Usually left blank or Total Full Marks */}
                           <td className="border border-black text-center">{subjects.reduce((a,b)=>a+b.theoryMax, 0)}</td>
                           <td className="border border-black"></td>
                           <td className="border border-black text-center">{subjects.reduce((a,b)=>a+b.practicalMax, 0)}</td>
                           <td className="border border-black"></td>
                           
                           {/* TH Result */}
                           <td className="border border-black text-center">{totalTheoryGrade}</td>
                           <td className="border border-black text-center"></td>
                           
                           {/* IN Result */}
                           <td className="border border-black text-center">{totalPracticalGrade}</td>
                           <td className="border border-black text-center"></td>
                           
                           {/* Final Grade */}
                           <td className="border border-black text-center">{overallGrade.grade}</td>
                           <td className="border border-black text-center">{avgGP}</td>
                        </>
                      ) : (
                        <>
                          <td className="py-4 text-right font-bold text-slate-800">{maxTotal}</td>
                          <td className="py-4 text-right"></td>
                          <td className="py-4 text-right font-bold" style={{ color: tmpl.themeColor }}>{totalMarks}</td>
                          <td className="py-4 text-center font-bold text-slate-800">GPA: {avgGP}</td>
                          <td className="py-4"></td>
                        </>
                      )}
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* === OFFICIAL FOOTER LAYOUT === */}
              {isOfficial ? (
                <div className="mt-auto">
                   <div className="border border-black flex mb-8">
                      {/* Comments Box */}
                      <div className="w-1/2 p-2 border-r border-black flex flex-col min-h-[120px]">
                         <span className="text-xs font-bold underline mb-1">Class Teacher's Comments:</span>
                         <p className="font-handwriting text-lg text-blue-900 leading-tight px-2 italic">
                            {student.aiRemark || "Excellent progress shown in all subjects."}
                         </p>
                      </div>
                      
                      {/* Summary Table */}
                      <div className="w-1/2">
                         <div className="grid grid-cols-2 border-b border-black">
                            <div className="p-1 border-r border-black flex justify-between px-2 text-sm font-bold">
                               <span>Grade</span>
                               <span>{overallGrade.grade}</span>
                            </div>
                            <div className="p-1 flex justify-between px-2 text-sm font-bold">
                               <span>Writing</span>
                               <span>-</span>
                            </div>
                         </div>
                         <div className="grid grid-cols-2 border-b border-black">
                            <div className="p-1 border-r border-black flex justify-between px-2 text-sm font-bold">
                               <span>Rank</span>
                               <span>{rank}</span>
                            </div>
                            <div className="p-1 flex justify-between px-2 text-sm font-bold">
                               <span>Speaking</span>
                               <span>-</span>
                            </div>
                         </div>
                         <div className="grid grid-cols-2 border-b border-black">
                            <div className="p-1 border-r border-black flex justify-between px-2 text-sm font-bold">
                               <span>Attendance</span>
                               <span>{student.attendance?.present ? `${student.attendance.present} / ${student.attendance.total}` : '-'}</span>
                            </div>
                            <div className="p-1 flex justify-between px-2 text-sm font-bold">
                               <span>Art</span>
                               <span>-</span>
                            </div>
                         </div>
                         <div className="grid grid-cols-2">
                            <div className="p-1 border-r border-black flex justify-between px-2 text-sm font-bold bg-slate-200">
                               <span>Result</span>
                               <span>{finalResult}</span>
                            </div>
                            <div className="p-1 flex justify-between px-2 text-sm font-bold">
                               <span>Hygiene</span>
                               <span>-</span>
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Signatures */}
                   <div className="flex justify-between items-end mb-4 px-4">
                      <div className="text-center">
                         <div className="h-10 w-32 mb-1 border-b border-black"></div>
                         <span className="text-xs font-bold">Class Teacher's Sign.</span>
                      </div>
                      <div className="text-center">
                         <div className="h-10 w-32 mb-1 border-b border-black"></div>
                         <span className="text-xs font-bold">Guardian's Sign.</span>
                      </div>
                      <div className="text-center">
                         <div className="h-10 w-32 mb-1 border-b border-black"></div>
                         <span className="text-xs font-bold">Principal's Sign.</span>
                      </div>
                   </div>
                </div>
              ) : (
                /* === STANDARD SUMMARY SECTION === */
                <div className="grid grid-cols-2 gap-8 mb-8">
                   <div className={`p-6 rounded-lg ${tmpl.layoutStyle === 'modern' ? 'bg-slate-50 border border-slate-200' : 'border border-black'}`}>
                      <h3 className="text-sm font-bold uppercase text-slate-500 mb-4">Final Result</h3>
                      <div className="flex justify-between items-center mb-4">
                         <span className="text-slate-600 font-medium">Result Status</span>
                         <span 
                          className={`text-2xl font-bold px-4 py-1 rounded border`}
                          style={{ 
                            backgroundColor: tmpl.layoutStyle === 'modern' ? (hasFailed ? '#fee2e2' : '#dcfce7') : 'transparent',
                            color: hasFailed ? '#b91c1c' : '#15803d',
                            borderColor: tmpl.layoutStyle === 'modern' ? 'transparent' : '#000'
                          }}
                         >
                           {finalResult}
                         </span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                         <span className="text-slate-600">Overall Percentage</span>
                         <span className="text-xl font-bold text-slate-800">{percentage.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-slate-200 mt-2">
                         <span className="text-slate-600">Class Rank</span>
                         <span className="text-xl font-bold text-slate-800">{rank}</span>
                      </div>
                      {tmpl.showAttendance && student.attendance && (
                        <div className="flex justify-between items-center pt-4 border-t border-slate-200 mt-2">
                           <span className="text-slate-600">Attendance</span>
                           <span className="text-lg font-bold text-slate-800">{student.attendance.present} / {student.attendance.total}</span>
                        </div>
                      )}
                   </div>

                   {/* Remarks */}
                   {tmpl.showRemarks && (
                     <div className={`p-6 rounded-lg flex flex-col ${tmpl.layoutStyle === 'modern' ? 'bg-slate-50 border border-slate-200' : 'border border-black'}`}>
                        <h3 className="text-sm font-bold uppercase text-slate-500 mb-2">Teacher's Remarks</h3>
                        <p className="text-slate-700 italic leading-relaxed flex-grow text-sm">
                          "{student.aiRemark || "Good performance."}"
                        </p>
                        <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-end">
                           <div className="flex flex-col items-center">
                              <div className="h-10 w-32 border-b border-slate-400 mb-1"></div>
                              <span className="text-xs text-slate-400">{tmpl.signatureText}</span>
                           </div>
                        </div>
                     </div>
                   )}
                </div>
              )}

              {/* === GRADING SCALE LEGEND === */}
              <div className={`${isOfficial ? '' : 'mt-auto'}`}>
                 {tmpl.showGradingScale && (
                   <>
                    {isOfficial ? (
                      <div className="border border-black text-[10px] flex text-center">
                         {config.gradingRules.map((rule, idx) => (
                           <div key={rule.grade} className={`flex-1 ${idx !== config.gradingRules.length - 1 ? 'border-r border-black' : ''}`}>
                              <div className="bg-slate-100 border-b border-black font-bold p-1">{rule.minPercentage}% & Above</div>
                              <div className="p-1 font-bold">{rule.label}</div>
                              <div className="border-t border-black p-1 font-bold bg-yellow-100">{rule.grade}</div>
                           </div>
                         ))}
                      </div>
                    ) : (
                      <>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Grading System</h4>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 border-t border-slate-200 pt-2">
                            {config.gradingRules.map(rule => (
                              <span key={rule.grade}>
                                <span className="font-bold text-slate-700">{rule.grade}</span> ({rule.gradePoint} PT): &ge;{rule.minPercentage}%
                              </span>
                            ))}
                        </div>
                      </>
                    )}
                   </>
                 )}
                 {!isOfficial && (
                   <div className="text-center mt-6 text-[10px] text-slate-300">
                      Generated by SmartMarks
                   </div>
                 )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarksheetView;