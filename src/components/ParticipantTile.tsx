import React, { useEffect, useRef } from 'react';
import { MicOff, UserX } from 'lucide-react';
import type { BackgroundEffect, Participant } from '../shared/types.ts';
import { MicOffIcon, PinIcon, RaiseHandIcon } from './MeetIcons.tsx';
import { getInitialChar } from '../utils/persianTime.ts';

interface ParticipantTileProps {
  participant: Participant;
  isLocal: boolean;
  isViewerHost: boolean;
  isPinned: boolean;
  stream?: MediaStream | null;
  bgEffect?: BackgroundEffect;
  compact?: boolean;
  onTogglePin: (participantId: string) => void;
  onHostMute?: (participantId: string) => void;
  onHostRemove?: (participantId: string) => void;
}

export const ParticipantTile: React.FC<ParticipantTileProps> = ({
  participant,
  isLocal,
  isViewerHost,
  isPinned,
  stream,
  bgEffect = 'none',
  compact = false,
  onTogglePin,
  onHostMute,
  onHostRemove,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const showVideo = Boolean(stream && (participant.camOn || participant.isPresenting));

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (showVideo && stream) {
      el.srcObject = stream;
    } else {
      el.srcObject = null;
    }
  }, [showVideo, stream]);

  const bgClass =
    isLocal && !participant.isPresenting
      ? bgEffect === 'blur-light'
        ? 'blur-[2px] scale-[1.02]'
        : bgEffect === 'blur-strong'
          ? 'blur-[6px] scale-[1.04]'
          : ''
      : '';

  return (
    <div
      data-testid={`participant-tile-${participant.id}`}
      className={`group relative w-full h-full min-h-[110px] rounded-xl overflow-hidden bg-[#3c4043] flex items-center justify-center select-none transition-shadow duration-150 ${
        participant.isSpeaking && participant.micOn
          ? 'ring-2 ring-[#8ab4f8]'
          : 'ring-1 ring-white/5'
      }`}
    >
      {/* Video or Meet Avatar Stage */}
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={`w-full h-full ${
            participant.isPresenting ? 'object-contain bg-[#18191b]' : 'object-cover'
          } ${isLocal && !participant.isPresenting ? '-scale-x-100' : ''} ${bgClass}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center relative">
          {/* Subtle speaking ring halo */}
          {participant.isSpeaking && participant.micOn && (
            <span
              aria-hidden="true"
              className="absolute w-24 h-24 rounded-full border-2 border-[#8ab4f8]/50 animate-ping"
            />
          )}
          <div
            className={`${
              compact ? 'w-14 h-14 text-xl' : 'w-20 h-20 sm:w-24 sm:h-24 text-3xl sm:text-4xl'
            } rounded-full text-white font-medium flex items-center justify-center shadow-md relative z-10`}
            style={{ backgroundColor: participant.avatarColor }}
          >
            {getInitialChar(participant.name)}
          </div>
        </div>
      )}

      {/* Top-Right Mic Status Badge (Meet Exact Circular Indicator) */}
      <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
        {!participant.micOn ? (
          <div
            className="w-7 h-7 rounded-full bg-[#202124]/80 text-white flex items-center justify-center"
            title="میکروفون بسته است"
          >
            <MicOffIcon className="w-4 h-4" />
          </div>
        ) : (
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              participant.isSpeaking ? 'bg-[#1a73e8] text-white' : 'bg-[#202124]/65 text-[#8ab4f8]'
            }`}
            title="میکروفون روشن است"
          >
            <div className="flex items-center gap-[2px] h-3">
              {[0, 1, 2].map((bar) => (
                <span
                  key={bar}
                  className={`w-[2.5px] rounded-full bg-current ${
                    participant.isSpeaking ? 'h-3' : 'h-1.5'
                  }`}
                  style={
                    participant.isSpeaking
                      ? {
                          animation: `speakingWave 0.6s ease-in-out ${bar * 0.14}s infinite`,
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Top-Left Hand Raised Badge */}
      {participant.handRaised && (
        <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 bg-[#fdd663] text-[#202124] px-2.5 py-1 rounded-full text-xs font-medium shadow">
          <RaiseHandIcon className="w-3.5 h-3.5" />
          {!compact && <span>دست بالا</span>}
        </div>
      )}

      {/* Center Hover Controls (Meet Floating Action Bar) */}
      <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 bg-[#202124]/85 backdrop-blur-sm px-2 py-1.5 rounded-full shadow-lg border border-white/10">
          <button
            type="button"
            onClick={() => onTogglePin(participant.id)}
            aria-label={isPinned ? `لغو پین ${participant.name}` : `پین کردن ${participant.name}`}
            title={isPinned ? 'لغو پین' : 'پین کردن در صفحه'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              isPinned
                ? 'bg-[#8ab4f8] text-[#202124]'
                : 'text-white hover:bg-white/15'
            }`}
          >
            <PinIcon className="w-4 h-4" />
          </button>

          {isViewerHost && !isLocal && participant.micOn && onHostMute && (
            <button
              type="button"
              onClick={() => onHostMute(participant.id)}
              aria-label={`بستن صدای ${participant.name}`}
              title="بستن میکروفون"
              className="w-9 h-9 rounded-full text-white hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <MicOff className="w-4 h-4" />
            </button>
          )}

          {isViewerHost && !isLocal && onHostRemove && (
            <button
              type="button"
              onClick={() => onHostRemove(participant.id)}
              aria-label={`حذف ${participant.name} از کلاس`}
              title="اخراج از کلاس"
              className="w-9 h-9 rounded-full text-[#f28b82] hover:bg-[#ea4335]/20 flex items-center justify-center transition-colors"
            >
              <UserX className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom Scrim & Participant Name */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 via-black/30 to-transparent z-10" />
      <div className="absolute bottom-2.5 right-3 left-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 min-w-0">
          {isPinned && (
            <PinIcon className="w-3.5 h-3.5 text-[#8ab4f8] shrink-0" />
          )}
          <span className="text-white text-xs sm:text-sm font-medium truncate drop-shadow-sm">
            {participant.name}
            {isLocal ? ' (شما)' : ''}
          </span>
        </div>
        {participant.role === 'host' && (
          <span className="text-[11px] font-medium text-[#a8c7fa] bg-[#202124]/75 px-2 py-0.5 rounded shrink-0">
            میزبان
          </span>
        )}
      </div>
    </div>
  );
};
