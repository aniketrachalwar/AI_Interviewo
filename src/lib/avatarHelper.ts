export const PROFESSIONAL_HEADSHOTS = [
  { name: 'Rohan (Engineering)', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300' },
  { name: 'Ananya (Product)', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300' },
  { name: 'Vikram (Leadership)', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300' },
  { name: 'Meera (Design & AI)', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300' },
  { name: 'Priya (Operations)', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300' },
];

export function generateInitialsAvatar(name?: string): string {
  const seed = encodeURIComponent(name && name.trim().length > 0 ? name.trim() : 'Member');
  return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}&backgroundColor=0A66C2&textColor=ffffff&fontSize=42`;
}

export function getAvatarUrl(avatarUrl?: string, name?: string): string {
  if (avatarUrl && avatarUrl.trim().length > 0) {
    return avatarUrl.trim();
  }
  return generateInitialsAvatar(name);
}
