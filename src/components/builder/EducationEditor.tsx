import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Education } from '../../types/database';

interface EducationEditorProps {
  education: Education[];
  onChange: (education: Education[]) => void;
}

export const EducationEditor: React.FC<EducationEditorProps> = ({ education, onChange }) => {
  const [expandedId, setExpandedId] = useState<string | null>(education[0]?.id || null);

  const addEducation = () => {
    const newEdu: Education = {
      id: 'edu_' + Date.now(),
      institution: '',
      degree: '',
      field: '',
      start_year: '',
      end_year: ''
    };
    onChange([newEdu, ...education]);
    setExpandedId(newEdu.id);
  };

  const updateEducation = (id: string, updates: Partial<Education>) => {
    onChange(education.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const removeEducation = (id: string) => {
    onChange(education.filter((e) => e.id !== id));
  };

  return (
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-brand" />
            Education
          </h3>
          <p className="text-xs text-text-secondary">Add universities, degrees, and academic qualifications.</p>
        </div>
        <button
          type="button"
          onClick={addEducation}
          className="px-3 py-1.5 text-xs font-semibold bg-brand text-white rounded-full hover:bg-brand-hover transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add education
        </button>
      </div>

      {education.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-border rounded-lg">
          <GraduationCap className="w-8 h-8 text-text-muted mx-auto mb-2" />
          <p className="text-xs text-text-secondary">No academic education listed yet.</p>
          <button
            type="button"
            onClick={addEducation}
            className="mt-2 text-xs font-semibold text-brand hover:underline"
          >
            + Add degree or program
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {education.map((edu, index) => {
            const isExpanded = expandedId === edu.id;
            return (
              <div
                key={edu.id || index}
                className="border border-border rounded-lg overflow-hidden transition-colors"
              >
                <div
                  className="px-4 py-3 bg-[#F9F9F8] flex items-center justify-between cursor-pointer hover:bg-[#F3F6F8]"
                  onClick={() => setExpandedId(isExpanded ? null : edu.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-[#EBF4FD] text-brand flex items-center justify-center font-semibold text-xs">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-text-primary">
                        {edu.degree || 'Degree'} {edu.field ? `in ${edu.field}` : ''}
                      </h4>
                      <p className="text-[11px] text-text-secondary">
                        {edu.institution || 'Institution'} ({edu.start_year || 'Year'} — {edu.end_year || 'Year'})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeEducation(edu.id);
                      }}
                      className="p-1 text-text-muted hover:text-red-600 transition-colors"
                      title="Delete education"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 space-y-3 bg-white border-t border-border-subtle">
                    <div>
                      <label className="block text-xs font-semibold text-text-primary mb-1">
                        School / University *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. University of California, Berkeley"
                        value={edu.institution}
                        onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Degree *</label>
                        <input
                          type="text"
                          placeholder="e.g. Bachelor of Science"
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Field of Study</label>
                        <input
                          type="text"
                          placeholder="e.g. Computer Science & Engineering"
                          value={edu.field}
                          onChange={(e) => updateEducation(edu.id, { field: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Start Year</label>
                        <input
                          type="text"
                          placeholder="e.g. 2016"
                          value={edu.start_year}
                          onChange={(e) => updateEducation(edu.id, { start_year: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Graduation Year</label>
                        <input
                          type="text"
                          placeholder="e.g. 2020"
                          value={edu.end_year}
                          onChange={(e) => updateEducation(edu.id, { end_year: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
