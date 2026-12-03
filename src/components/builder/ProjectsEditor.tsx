import React, { useState } from 'react';
import { FolderGit2, Plus, Trash2, Globe, Github, ChevronDown, ChevronUp } from 'lucide-react';
import { Project } from '../../types/database';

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
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-brand" />
            Projects & Portfolio
          </h3>
          <p className="text-xs text-text-secondary">
            Showcase technical applications, open-source work, or systems you built.
          </p>
        </div>
        <button
          type="button"
          onClick={addProject}
          className="px-3 py-1.5 text-xs font-semibold bg-brand text-white rounded-full hover:bg-brand-hover transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-border rounded-lg">
          <FolderGit2 className="w-8 h-8 text-text-muted mx-auto mb-2" />
          <p className="text-xs text-text-secondary">No portfolio projects listed yet.</p>
          <button
            type="button"
            onClick={addProject}
            className="mt-2 text-xs font-semibold text-brand hover:underline"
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
                className="border border-border rounded-lg overflow-hidden transition-colors"
              >
                <div
                  className="px-4 py-3 bg-[#F9F9F8] flex items-center justify-between cursor-pointer hover:bg-[#F3F6F8]"
                  onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-[#EBF4FD] text-brand flex items-center justify-center font-semibold text-xs">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-text-primary">{proj.title || 'Project Name'}</h4>
                      <p className="text-[11px] text-text-secondary">
                        {proj.tech_stack?.length ? proj.tech_stack.join(' • ') : 'Technologies not specified'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeProject(proj.id);
                      }}
                      className="p-1 text-text-muted hover:text-red-600 transition-colors"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 space-y-3 bg-white border-t border-border-subtle">
                    <div>
                      <label className="block text-xs font-semibold text-text-primary mb-1">Project Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Real-Time Stream Processing Engine"
                        value={proj.title}
                        onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-primary mb-1">
                        Technologies Used (comma separated)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Go, Kafka, Docker, Prometheus"
                        value={proj.tech_stack ? proj.tech_stack.join(', ') : ''}
                        onChange={(e) => handleTechStackChange(proj.id, e.target.value)}
                        className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Project Demo URL</label>
                        <div className="relative">
                          <Globe className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-2.5" />
                          <input
                            type="url"
                            placeholder="https://example.com"
                            value={proj.live_url}
                            onChange={(e) => updateProject(proj.id, { live_url: e.target.value })}
                            className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-primary mb-1">Source Repository URL</label>
                        <div className="relative">
                          <Github className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-2.5" />
                          <input
                            type="url"
                            placeholder="https://github.com/user/project"
                            value={proj.repo_url}
                            onChange={(e) => updateProject(proj.id, { repo_url: e.target.value })}
                            className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-primary mb-1">Description & Architecture</label>
                      <textarea
                        rows={3}
                        placeholder="Detail the technical architecture, problem statement, performance benchmarks, and results..."
                        value={proj.description}
                        onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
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
