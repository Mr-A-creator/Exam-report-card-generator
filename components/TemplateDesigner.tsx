import React from 'react';
import { ReportTemplate, AppConfig, Student, Subject, ClassGroup } from '../types';
import MarksheetView from './MarksheetView';
import { Palette, Layout, Type, AlignCenter, AlignLeft, AlignRight, Image as ImageIcon } from 'lucide-react';

interface TemplateDesignerProps {
  template: ReportTemplate;
  config: AppConfig;
  activeClass: ClassGroup;
  onUpdateTemplate: (template: ReportTemplate) => void;
}

const TemplateDesigner: React.FC<TemplateDesignerProps> = ({ 
  template, 
  config, 
  activeClass,
  onUpdateTemplate 
}) => {

  const handleChange = (field: keyof ReportTemplate, value: any) => {
    onUpdateTemplate({ ...template, [field]: value });
  };

  // Use the first student for preview, or a dummy if none exist
  const previewStudent = activeClass.students[0] || {
    id: 'preview',
    name: 'Rabita Yadav (Preview)',
    rollNumber: '801',
    marks: activeClass.subjects.reduce((acc, sub) => ({ ...acc, [sub.id]: Math.floor(sub.maxMarks * 0.85) }), {}),
    aiRemark: "Excellent! Has shown consistent improvement in all subjects."
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      {/* Controls Panel */}
      <div className="w-full lg:w-1/3 bg-white rounded-lg shadow-lg overflow-y-auto p-6 border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Palette size={20} /> Design Template
        </h2>

        <div className="space-y-8">
          
          {/* Layout Style */}
          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Layout size={16} /> Layout Style
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {['modern', 'classic', 'minimal', 'official'].map((style) => (
                <button
                  key={style}
                  onClick={() => handleChange('layoutStyle', style)}
                  className={`py-2 px-3 rounded border text-sm font-medium capitalize transition-all ${
                    template.layoutStyle === style 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              * "Official" layout mimics traditional academic marksheets (yellow background).
            </p>
          </section>

          {/* Theme Color */}
          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Theme Color</h3>
            <div className="flex flex-wrap gap-3">
              {['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0f172a'].map((color) => (
                <button
                  key={color}
                  onClick={() => handleChange('themeColor', color)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${template.themeColor === color ? 'border-slate-900 ring-2 ring-slate-200' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
              <input 
                type="color" 
                value={template.themeColor}
                onChange={(e) => handleChange('themeColor', e.target.value)}
                className="w-8 h-8 rounded-full p-0 border-0 overflow-hidden cursor-pointer"
              />
            </div>
          </section>

          {/* Typography & Alignment */}
          <section>
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
               <Type size={16} /> Typography & Header
             </h3>
             <div className="space-y-3">
                <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                   {[
                      { val: 'sans', label: 'Sans' }, 
                      { val: 'serif', label: 'Serif' }, 
                      { val: 'mono', label: 'Mono' }
                   ].map(font => (
                      <button
                        key={font.val}
                        onClick={() => handleChange('fontFamily', font.val)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded ${template.fontFamily === font.val ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
                      >
                        {font.label}
                      </button>
                   ))}
                </div>
                <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                   {[
                      { val: 'left', icon: AlignLeft }, 
                      { val: 'center', icon: AlignCenter }, 
                      { val: 'right', icon: AlignRight }
                   ].map(align => (
                      <button
                        key={align.val}
                        onClick={() => handleChange('headerAlignment', align.val)}
                        className={`flex-1 py-1.5 flex justify-center rounded ${template.headerAlignment === align.val ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}
                      >
                        <align.icon size={16} />
                      </button>
                   ))}
                </div>
             </div>
          </section>

          {/* Content Options */}
          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Content Options</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-2 border rounded hover:bg-slate-50 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={template.showGradingScale} 
                  onChange={(e) => handleChange('showGradingScale', e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">Show Grading Scale Table</span>
              </label>
              <label className="flex items-center gap-3 p-2 border rounded hover:bg-slate-50 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={template.showRemarks} 
                  onChange={(e) => handleChange('showRemarks', e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">Show Teacher Remarks</span>
              </label>
            </div>
          </section>

          {/* School Details */}
          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
               <ImageIcon size={16} /> School Details
            </h3>
            <div className="space-y-3">
               <div>
                  <label className="block text-xs text-slate-500 mb-1">Logo URL</label>
                  <input 
                    type="text" 
                    value={template.logoUrl}
                    onChange={(e) => handleChange('logoUrl', e.target.value)}
                    className="w-full border rounded p-2 text-sm"
                    placeholder="https://example.com/logo.png"
                  />
               </div>
               <div>
                  <label className="block text-xs text-slate-500 mb-1">School Address Line</label>
                  <textarea 
                    value={template.schoolAddress}
                    onChange={(e) => handleChange('schoolAddress', e.target.value)}
                    className="w-full border rounded p-2 text-sm h-20 resize-none"
                    placeholder="Enter school address..."
                  />
               </div>
               <div>
                  <label className="block text-xs text-slate-500 mb-1">Signature Label</label>
                  <input 
                    type="text" 
                    value={template.signatureText}
                    onChange={(e) => handleChange('signatureText', e.target.value)}
                    className="w-full border rounded p-2 text-sm"
                  />
               </div>
            </div>
          </section>

        </div>
      </div>

      {/* Preview Panel */}
      <div className="flex-1 bg-slate-200 rounded-lg shadow-inner overflow-hidden relative flex flex-col items-center justify-center p-8">
         <div className="absolute top-4 right-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-500 z-10">
            Live Preview
         </div>
         <div className="scale-[0.65] origin-top h-full overflow-y-auto no-scrollbar shadow-2xl">
            <MarksheetView 
              students={[previewStudent]} 
              subjects={activeClass.subjects} 
              config={config} 
              className={activeClass.name} 
              onClose={() => {}} 
              mode="preview"
              template={template}
            />
         </div>
      </div>
    </div>
  );
};

export default TemplateDesigner;