import React, { useState } from 'react';
import { User, Link as LinkIcon } from 'lucide-react';
import { PROFESSIONAL_HEADSHOTS, generateInitialsAvatar, getAvatarUrl } from '../../lib/avatarHelper';

interface AvatarSelectorProps {
  avatarUrl: string;
  fullName: string;
  onChange: (url: string) => void;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({ avatarUrl, fullName, onChange }) => {
  const [customInput, setCustomInput] = useState(avatarUrl || '');
  const [mode, setMode] = useState<'presets' | 'custom'>('presets');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim()) {
      onChange(customInput.trim());
    }
  };

  const handleSelectPreset = (url: string) => {
    onChange(url);
    setCustomInput(url);
  };

  const handleUseInitials = () => {
    const url = generateInitialsAvatar(fullName);
    onChange(url);
    setCustomInput(url);
  };

  const displayAvatar = getAvatarUrl(avatarUrl, fullName);

  return (
    <div className="bg-white border border-border rounded-lg p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Profile Photo</h3>
          <p className="text-xs text-text-secondary">
            Select a verified corporate headshot, generate your monogram, or link your image.
          </p>
        </div>
        <div className="flex gap-1 bg-[#F4F2EE] p-0.5 rounded-full text-xs">
          <button
            type="button"
            onClick={() => setMode('presets')}
            className={`px-3 py-1 rounded-full font-medium transition-colors ${
              mode === 'presets' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Presets
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`px-3 py-1 rounded-full font-medium transition-colors ${
              mode === 'custom' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Custom URL
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative shrink-0">
          <img
            src={displayAvatar}
            alt={fullName || 'Avatar'}
            className="w-20 h-20 rounded-full border border-border object-cover bg-[#F4F2EE]"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = generateInitialsAvatar(fullName);
            }}
          />
        </div>

        {mode === 'presets' ? (
          <div className="w-full space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUseInitials}
                className="px-3 py-1.5 text-xs border border-border rounded-full hover:border-brand hover:text-brand text-text-primary transition-colors flex items-center gap-1.5 font-medium"
              >
                <User className="w-3.5 h-3.5 text-brand" />
                Initials Monogram
              </button>

              {PROFESSIONAL_HEADSHOTS.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleSelectPreset(item.url)}
                  className="px-3 py-1.5 text-xs border border-border rounded-full hover:border-brand hover:text-brand text-text-secondary transition-colors font-medium"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="w-full space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-2.5 w-3.5 h-3.5 text-text-muted" />
                <input
                  type="url"
                  placeholder="https://example.com/your-headshot.jpg"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-brand text-white rounded-full hover:bg-brand-hover transition-colors"
              >
                Apply
              </button>
            </div>
            <p className="text-[11px] text-text-muted">
              Paste a public image link from LinkedIn, GitHub, or your corporate website.
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
