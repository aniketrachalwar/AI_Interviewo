import React, { useState } from 'react';
import { User, Link as LinkIcon } from 'lucide-react';
import { PROFESSIONAL_HEADSHOTS, generateInitialsAvatar, getAvatarUrl } from '../../lib/avatarHelper';
import { Button, Card, Input, Tabs } from '../ui';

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
    <Card padding="md" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink">Profile Photo</h3>
          <p className="text-xs text-ink-muted">
            Select a clean headshot, generate your initials monogram, or paste an image link.
          </p>
        </div>

        <Tabs<'presets' | 'custom'>
          ariaLabel="Photo source"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'presets', label: 'Presets' },
            { value: 'custom', label: 'Custom URL' },
          ]}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="shrink-0">
          <img
            src={displayAvatar}
            alt={fullName || 'Avatar'}
            className="w-20 h-20 rounded-full border-2 border-border object-cover bg-paper"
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
                className="min-h-[40px] px-3.5 py-1.5 text-xs border border-border rounded-full hover:border-brand hover:text-brand text-ink bg-paper transition-colors inline-flex items-center gap-1.5 font-medium"
              >
                <User className="w-3.5 h-3.5 text-brand" />
                Initials Monogram
              </button>

              {PROFESSIONAL_HEADSHOTS.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleSelectPreset(item.url)}
                  className="min-h-[40px] px-3.5 py-1.5 text-xs border border-border rounded-full hover:border-brand hover:text-brand text-ink-muted bg-white transition-colors font-medium"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="w-full space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <Input
                  aria-label="Custom image URL"
                  type="url"
                  placeholder="https://example.com/your-headshot.jpg"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  leadingIcon={<LinkIcon className="w-4 h-4" />}
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Apply
              </Button>
            </div>
            <p className="text-xs text-ink-muted">
              Paste a public image link from your website or portfolio.
            </p>
          </form>
        )}
      </div>
    </Card>
  );
};
