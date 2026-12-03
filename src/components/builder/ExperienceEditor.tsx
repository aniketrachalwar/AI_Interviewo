import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, Calendar, Building, ChevronDown, ChevronUp } from 'lucide-react';
import { Experience } from '../../types/database';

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
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-brand" />
            Experience
          </h3>
          <p className="text-xs text-text-secondary">
            Detail your professional work history, roles, and measurable contributions.
          </p>
        </div>
        <button
          type="button"
          onClick={addExperience}
          className="px-3 py-1.5 text-xs font-semibold bg-brand text-white rounded-full hover:bg-brand-hover transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add position
        </button>
      </div>

      {experiences.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-border rounded-lg">
          <Briefcase className="w-8 h-8 text-text-muted mx-auto mb-2" />
          <p className="text-xs text-text-secondary">No professional experience listed yet.</p>
          <button
            type="button"
            onClick={addExperience}
            className="mt-2 text-xs font-semibold text-brand hover:underline"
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
                className="border border-border rounded-lg overflow-hidden transition-colors"
              >
                <div
                  className="px-4 py-3 bg-[#F9F9F8] flex items-center justify-between cursor-pointer hover:bg-[#F3F6F8]"
                  onClick={() => setExpandedId(isExpanded ? null : exp.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-[#EBF4FD] text-brand flex items-center justify-center font-semibold text-xs">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-text-primary">
                        {exp.role || 'Job Title'} {exp.company ? `• ${exp.company}` : ''}
                      </h4>
                      <p className="text-[11px] text-text-secondary flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-text-muted" />
                        {exp.start_date || 'Start Date'} — {exp.current ? 'Present' : exp.end_date || 'End Date'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeExperience(exp.id);
                      }}
                      className="p-1 text-text-muted hover:text-red-600 transition-colors"
                      title="Delete experience"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 space-y-3 bg-white border-t border-border-subtle">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Company / Organization *</label>
                        <div className="relative">
                          <Building className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-2.5" />
                          <input
                            type="text"
                            placeholder="e.g. Stripe, Google, or Enterprise Solutions"
                            value={exp.company}
                            onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                            className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Title / Role *</label>
                        <input
                          type="text"
                          placeholder="e.g. Senior Software Engineer"
                          value={exp.role}
                          onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Start Date</label>
                        <input
                          type="month"
                          value={exp.start_date}
                          onChange={(e) => updateExperience(exp.id, { start_date: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">End Date</label>
                        <div className="space-y-1.5">
                          <input
                            type="month"
                            disabled={exp.current}
                            value={exp.end_date}
                            onChange={(e) => updateExperience(exp.id, { end_date: e.target.value })}
                            className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary disabled:bg-[#F4F2EE] disabled:text-text-muted"
                          />
                          <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => updateExperience(exp.id, { current: e.target.checked, end_date: '' })}
                              className="rounded text-brand focus:ring-brand border-border"
                            />
                            I currently work in this role
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-primary mb-1">
                        Key Responsibilities & Achievements
                      </label>
                      <textarea
                        rows={3}
                        placeholder="• Architected streaming microservices...&#10;• Reduced latency by 35%...&#10;• Mentored junior and mid-level engineers..."
                        value={exp.description}
                        onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary leading-relaxed"
                      />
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
