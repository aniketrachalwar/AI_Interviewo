import React, { useState } from 'react';
import { Plus, X, Tag } from 'lucide-react';

interface SkillsEditorProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

const POPULAR_SKILLS = [
  'Distributed Systems',
  'TypeScript',
  'Go',
  'React',
  'PostgreSQL',
  'System Architecture',
  'Docker',
  'Kubernetes',
  'FastAPI',
  'Cloud Infrastructure',
  'Redis',
  'Microservices',
  'Python',
  'Team Leadership',
  'API Design'
];

export const SkillsEditor: React.FC<SkillsEditorProps> = ({ skills, onChange }) => {
  const [inputVal, setInputVal] = useState('');

  const addSkill = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    onChange([...skills, trimmed]);
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(inputVal);
    }
  };

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Tag className="w-4 h-4 text-brand" />
            Skills & Core Competencies
          </h3>
          <p className="text-xs text-text-secondary">
            Highlight technical proficiencies and domain expertise verified during interviews.
          </p>
        </div>
        <span className="text-xs text-text-secondary font-medium">
          {skills.length} skills added
        </span>
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Add a skill and press Enter (e.g. Distributed Systems, React)"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
        />
        <button
          type="button"
          onClick={() => addSkill(inputVal)}
          className="px-4 py-2 text-xs font-semibold bg-brand text-white rounded-full hover:bg-brand-hover transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {/* Active Skills Chips */}
      <div className="flex flex-wrap gap-2 pt-1 min-h-[40px]">
        {skills.length === 0 ? (
          <p className="text-xs text-text-muted italic">No skills listed yet. Select from common suggestions below or type your own.</p>
        ) : (
          skills.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F4F2EE] border border-border text-text-primary rounded-full text-xs font-medium"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                className="text-text-muted hover:text-red-600 transition-colors"
                aria-label={`Remove ${skill}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Suggested Skills */}
      <div className="pt-2 border-t border-border-subtle">
        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">Recommended Skills:</p>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_SKILLS.map((item) => {
            const isSelected = skills.some((s) => s.toLowerCase() === item.toLowerCase());
            return (
              <button
                key={item}
                type="button"
                disabled={isSelected}
                onClick={() => addSkill(item)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors flex items-center gap-1 ${
                  isSelected
                    ? 'bg-[#F4F2EE] border-border text-text-muted cursor-not-allowed'
                    : 'bg-white border-border text-text-secondary hover:border-brand hover:text-brand'
                }`}
              >
                {!isSelected && <Plus className="w-3 h-3 text-text-muted" />}
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
