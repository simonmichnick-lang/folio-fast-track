import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { Client } from '@/types/legal';
import { cn } from '@/lib/utils';

const BG_COLORS = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-cyan-600',
];

function avatarColor(name: string): string {
  return BG_COLORS[name.charCodeAt(0) % BG_COLORS.length];
}

const sizeClasses = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-12 w-12 text-base',
};

interface ClientAvatarProps {
  client: Client;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ClientAvatar({ client, size = 'md', className }: ClientAvatarProps) {
  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      <AvatarFallback className={cn(avatarColor(client.name), 'text-white font-semibold')}>
        {client.avatarInitials}
      </AvatarFallback>
    </Avatar>
  );
}
