'use client';

import { useAudioPlayerContext } from './AudioPlayerContext';
import { PlayerControls } from './PlayerControls';
import { CollapsedPlayer } from './CollapsedPlayer';
import { UnmuteButton } from './UnmuteButton';

export const AudioPlayer = () => {
  const player = useAudioPlayerContext();

  if (player.isLoading || player.hasError || player.tracks.length === 0) {
    return null;
  }

  const currentTrack = player.tracks[player.currentTrackIndex];

  return (
    <div
      role="region"
      aria-label={`Audio player${currentTrack ? ` — now playing: ${currentTrack.title}` : ''}`}
      className="fixed bottom-4 z-[60] right-4 left-4 md:left-auto"
    >
      {player.isCollapsed ? (
        <div className="flex items-center justify-end gap-2">
          {player.isMuted && (
            <UnmuteButton onUnmute={player.toggleMute} className="w-auto px-2" />
          )}
          <CollapsedPlayer
            isPlaying={player.isPlaying}
            analyserRef={player.analyserRef}
            onExpand={player.toggleCollapse}
          />
        </div>
      ) : (
        <div className="flex justify-center md:justify-end">
          <PlayerControls player={player} />
        </div>
      )}
    </div>
  );
};
