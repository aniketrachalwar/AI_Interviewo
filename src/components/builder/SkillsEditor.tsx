import React, { useState } from 'react';
import { Plus, X, Tag } from 'lucide-react';
import { Button, Card, Input } from '../ui';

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
    <Card padding="md" className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <Tag className="w-4 h-4 text-brand" />
            Skills &amp; Core Capabilities
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Highlight practical strengths and capabilities you can defend in conversation.
          </p>
        </div>
        <span className="text-xs text-ink-muted font-medium shrink-0">
          {skills.length} added
        </span>
      </div>

      {/* Input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <Input
            aria-label="Add a capability"
            type="text"
            placeholder="Add a capability and press Enter (e.g. System Design, Communication)"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <Button type="button" variant="primary" onClick={() => addSkill(inputVal)}>
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>

      {/* Active Skills Chips */}
      <div className="flex flex-wrap gap-2 min-h-[40px]">
        {skills.length === 0 ? (
          <p className="text-xs text-ink-muted italic">
            No capabilities listed yet. Choose from suggestions below or type your own.
          </p>
        ) : (
          skills.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 min-h-[36px] bg-paper border border-border text-ink rounded-full text-xs font-medium"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                className="min-h-[28px] min-w-[28px] inline-flex items-center justify-center rounded-full text-ink-muted hover:text-status-error hover:bg-status-errorBg transition-colors"
                aria-label={`Remove ${skill}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Suggested Skills */}
      <div className="pt-3 border-t border-border-subtle space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Recommended Capabilities
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_SKILLS.map((item) => {
            const isSelected = skills.some((s) => s.toLowerCase() === item.toLowerCase());
            return (
              <button
                key={item}
                type="button"
                disabled={isSelected}
                onClick={() => addSkill(item)}
                className={`min-h-[36px] text-xs px-3 py-1.5 rounded-full border transition-colors inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-paper border-border text-ink-muted/60 cursor-not-allowed'
                    : 'bg-white border-border text-ink-muted hover:border-brand hover:text-brand'
                }`}
              >
                {!isSelected && <Plus className="w-3 h-3" />}
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
