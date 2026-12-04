import React, { useState } from 'react';
import { GraduationCap, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Education } from '../../types/database';
import { Button, Card, Input } from '../ui';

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
    <Card padding="md" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-brand" />
            Education
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Add universities, degrees, and academic qualifications.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={addEducation}>
          <Plus className="w-3.5 h-3.5" />
          Add education
        </Button>
      </div>

      {education.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-border-dark rounded-control bg-paper/50">
          <GraduationCap className="w-7 h-7 text-ink-muted mx-auto mb-2" />
          <p className="text-sm text-ink-muted">No academic education listed yet.</p>
          <button
            type="button"
            onClick={addEducation}
            className="mt-2 min-h-[40px] px-3 text-xs font-semibold text-brand hover:underline"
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
                className="border border-border rounded-control overflow-hidden bg-white"
              >
                <div
                  className="px-4 py-3 bg-paper flex items-center justify-between cursor-pointer hover:bg-border-subtle/60 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : edu.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-[10px] bg-brand-light text-brand flex items-center justify-center font-semibold text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-ink truncate">
                        {edu.degree || 'Degree'} {edu.field ? `in ${edu.field}` : ''}
                      </h4>
                      <p className="text-xs text-ink-muted truncate">
                        {edu.institution || 'Institution'} ({edu.start_year || 'Year'} — {edu.end_year || 'Year'})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeEducation(edu.id);
                      }}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-status-error hover:bg-status-errorBg transition-colors"
                      title="Delete education"
                      aria-label="Delete education"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <span className="p-1.5 text-ink-muted">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 space-y-4 bg-white border-t border-border-subtle">
                    <Input
                      label="School / University *"
                      type="text"
                      placeholder="e.g. National Institute of Technology Surathkal"
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Degree *"
                        type="text"
                        placeholder="e.g. B.Tech, Bachelor of Science"
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                      />

                      <Input
                        label="Field of Study"
                        type="text"
                        placeholder="e.g. Computer Science & Engineering"
                        value={edu.field}
                        onChange={(e) => updateEducation(edu.id, { field: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Start Year"
                        type="text"
                        placeholder="e.g. 2017"
                        value={edu.start_year}
                        onChange={(e) => updateEducation(edu.id, { start_year: e.target.value })}
                      />

                      <Input
                        label="Graduation Year"
                        type="text"
                        placeholder="e.g. 2021"
                        value={edu.end_year}
                        onChange={(e) => updateEducation(edu.id, { end_year: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
