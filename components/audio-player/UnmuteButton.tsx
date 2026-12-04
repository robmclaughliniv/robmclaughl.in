'use client';

import { VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface UnmuteButtonProps {
  onUnmute: () => void;
  className?: string;
}

export const UnmuteButton = ({ onUnmute, className }: UnmuteButtonProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      className={cn(
        'player-btn h-11 w-full gap-2 rounded-none border border-accent/60 bg-background/70',
        'font-pixel text-[10px] text-accent hover:bg-accent/10 md:h-8',
        className
      )}
      onClick={onUnmute}
      aria-label="Unmute"
    >
      <VolumeX className="size-4" aria-hidden="true" />
      Unmute
    </Button>
  );
};
