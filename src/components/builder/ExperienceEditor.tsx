import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, Calendar, Building, ChevronDown, ChevronUp } from 'lucide-react';
import { Experience } from '../../types/database';
import { Button, Card, Input, Textarea } from '../ui';

interface ExperienceEditorProps {
  experiences: Experience[];
  onChange: (experiences: Experience[]) => void;
}

export const ExperienceEditor: React.FC<ExperienceEditorProps> = ({ experiences, onChange }) => {
  const [expandedId, setExpandedId] = useState<string | null>(experiences[0]?.id || null);

  const addExperience = () => {
    const newExp: Experience = {
      id: 'exp_' + Date.now(),
      company: '',
      role: '',
      start_date: '',
      end_date: '',
      current: false,
      description: ''
    };
    onChange([newExp, ...experiences]);
    setExpandedId(newExp.id);
  };

  const updateExperience = (id: string, updates: Partial<Experience>) => {
    onChange(experiences.map((exp) => (exp.id === id ? { ...exp, ...updates } : exp)));
  };

  const removeExperience = (id: string) => {
    onChange(experiences.filter((exp) => exp.id !== id));
  };

  return (
    <Card padding="md" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand" />
            Experience
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Detail your work history, roles, and measurable ownership.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={addExperience}>
          <Plus className="w-3.5 h-3.5" />
          Add position
        </Button>
      </div>

      {experiences.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-border-dark rounded-control bg-paper/50">
          <Briefcase className="w-7 h-7 text-ink-muted mx-auto mb-2" />
          <p className="text-sm text-ink-muted">No work experience listed yet.</p>
          <button
            type="button"
            onClick={addExperience}
            className="mt-2 min-h-[40px] px-3 text-xs font-semibold text-brand hover:underline"
          >
            + Add your first position
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {experiences.map((exp, index) => {
            const isExpanded = expandedId === exp.id;
            return (
              <div
                key={exp.id || index}
                className="border border-border rounded-control overflow-hidden bg-white"
              >
                <div
                  className="px-4 py-3 bg-paper flex items-center justify-between cursor-pointer hover:bg-border-subtle/60 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : exp.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-[10px] bg-brand-light text-brand flex items-center justify-center font-semibold text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-ink truncate">
                        {exp.role || 'Job Title'} {exp.company ? `· ${exp.company}` : ''}
                      </h4>
                      <p className="text-xs text-ink-muted flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {exp.start_date || 'Start Date'} — {exp.current ? 'Present' : exp.end_date || 'End Date'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeExperience(exp.id);
                      }}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-status-error hover:bg-status-errorBg transition-colors"
                      title="Delete experience"
                      aria-label="Delete experience"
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Company / Organization *"
                        type="text"
                        placeholder="e.g. PayGrid India"
                        value={exp.company}
                        onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                        leadingIcon={<Building className="w-4 h-4" />}
                      />

                      <Input
                        label="Title / Role *"
                        type="text"
                        placeholder="e.g. Senior Software Engineer"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Start Date"
                        type="month"
                        value={exp.start_date}
                        onChange={(e) => updateExperience(exp.id, { start_date: e.target.value })}
                      />

                      <div className="space-y-2">
                        <Input
                          label="End Date"
                          type="month"
                          disabled={exp.current}
                          value={exp.end_date}
                          onChange={(e) => updateExperience(exp.id, { end_date: e.target.value })}
                        />
                        <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer min-h-[32px]">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) =>
                              updateExperience(exp.id, { current: e.target.checked, end_date: '' })
                            }
                            className="w-4 h-4 rounded text-brand focus:ring-brand border-border"
                          />
                          I currently work in this role
                        </label>
                      </div>
                    </div>

                    <Textarea
                      label="Key Responsibilities & Achievements"
                      rows={3}
                      placeholder="• Led ledger redesign...&#10;• Presented architecture trade-offs...&#10;• Mentored campus hires..."
                      value={exp.description}
                      onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                    />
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
