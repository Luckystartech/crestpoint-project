const AVATAR_COLORS = [
  { bg: 'bg-avatar-blue', text: 'text-blue-700' },
  { bg: 'bg-avatar-purple', text: 'text-purple-700' },
  { bg: 'bg-avatar-green', text: 'text-green-700' },
  { bg: 'bg-avatar-yellow', text: 'text-yellow-700' },
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Avatar({ name, size = 'md', className = '' }: AvatarProps) {
  const parts = name.trim().split(/\s+/);
  const initials = parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();

  const colorIndex = hashName(name) % AVATAR_COLORS.length;
  const color = AVATAR_COLORS[colorIndex];

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded-full ${color.bg} flex items-center justify-center shrink-0 ${className}`}
    >
      <span className={`font-semibold ${color.text}`}>{initials}</span>
    </div>
  );
}
