import React, { useState } from 'react';
import { FolderGit2, Plus, Trash2, Globe, Github, ChevronDown, ChevronUp } from 'lucide-react';
import { Project } from '../../types/database';
import { Button, Card, Input, Textarea } from '../ui';

interface ProjectsEditorProps {
  projects: Project[];
  onChange: (projects: Project[]) => void;
}

export const ProjectsEditor: React.FC<ProjectsEditorProps> = ({ projects, onChange }) => {
  const [expandedId, setExpandedId] = useState<string | null>(projects[0]?.id || null);

  const addProject = () => {
    const newProj: Project = {
      id: 'proj_' + Date.now(),
      title: '',
      description: '',
      live_url: '',
      repo_url: '',
      tech_stack: []
    };
    onChange([newProj, ...projects]);
    setExpandedId(newProj.id);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    onChange(projects.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const removeProject = (id: string) => {
    onChange(projects.filter((p) => p.id !== id));
  };

  const handleTechStackChange = (id: string, rawText: string) => {
    const tags = rawText.split(',').map((t) => t.trim()).filter(Boolean);
    updateProject(id, { tech_stack: tags });
  };

  return (
    <Card padding="md" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-brand" />
            Projects &amp; Portfolio
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Showcase real projects, initiatives, or work samples you built.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={addProject}>
          <Plus className="w-3.5 h-3.5" />
          Add project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-border-dark rounded-control bg-paper/50">
          <FolderGit2 className="w-7 h-7 text-ink-muted mx-auto mb-2" />
          <p className="text-sm text-ink-muted">No portfolio projects listed yet.</p>
          <button
            type="button"
            onClick={addProject}
            className="mt-2 min-h-[40px] px-3 text-xs font-semibold text-brand hover:underline"
          >
            + Add a project
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((proj, index) => {
            const isExpanded = expandedId === proj.id;
            return (
              <div
                key={proj.id || index}
                className="border border-border rounded-control overflow-hidden bg-white"
              >
                <div
                  className="px-4 py-3 bg-paper flex items-center justify-between cursor-pointer hover:bg-border-subtle/60 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-[10px] bg-brand-light text-brand flex items-center justify-center font-semibold text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-ink truncate">
                        {proj.title || 'Project Name'}
                      </h4>
                      <p className="text-xs text-ink-muted truncate">
                        {proj.tech_stack?.length ? proj.tech_stack.join(' · ') : 'Tools not specified'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeProject(proj.id);
                      }}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-control text-ink-muted hover:text-status-error hover:bg-status-errorBg transition-colors"
                      title="Delete project"
                      aria-label="Delete project"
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
                      label="Project Name *"
                      type="text"
                      placeholder="e.g. Resilient Payment Webhook Dispatcher"
                      value={proj.title}
                      onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                    />

                    <Input
                      label="Skills & Tools Used (comma separated)"
                      type="text"
                      placeholder="e.g. Java, TypeScript, Design"
                      value={proj.tech_stack ? proj.tech_stack.join(', ') : ''}
                      onChange={(e) => handleTechStackChange(proj.id, e.target.value)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Project Demo URL"
                        type="url"
                        placeholder="https://example.com"
                        value={proj.live_url}
                        onChange={(e) => updateProject(proj.id, { live_url: e.target.value })}
                        leadingIcon={<Globe className="w-4 h-4" />}
                      />

                      <Input
                        label="Project Link / GitHub URL"
                        type="url"
                        placeholder="https://github.com/user/project"
                        value={proj.repo_url}
                        onChange={(e) => updateProject(proj.id, { repo_url: e.target.value })}
                        leadingIcon={<Github className="w-4 h-4" />}
                      />
                    </div>

                    <Textarea
                      label="Description & Impact"
                      rows={3}
                      placeholder="Describe the problem you solved, decisions made, and measurable outcome..."
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, { description: e.target.value })}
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
