import React, { useEffect, useState } from 'react';
import { Shield, User } from 'lucide-react';
import { getProfileInitials, isSafeProfilePhotoUrl } from '../utils/profilePhoto';

export type ProfileAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface ProfileAvatarProps {
  photoUrl?: string | null;
  displayName?: string | null;
  size?: ProfileAvatarSize;
  shape?: 'circle' | 'rounded';
  anonymous?: boolean;
  ring?: boolean;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<
  ProfileAvatarSize,
  { box: string; text: string; icon: string }
> = {
  xs: { box: 'w-7 h-7', text: 'text-[10px]', icon: 'w-3.5 h-3.5' },
  sm: { box: 'w-9 h-9', text: 'text-xs', icon: 'w-4 h-4' },
  md: { box: 'w-11 h-11', text: 'text-sm', icon: 'w-5 h-5' },
  lg: { box: 'w-14 h-14', text: 'text-base', icon: 'w-6 h-6' },
  xl: { box: 'w-16 h-16 sm:w-[72px] sm:h-[72px]', text: 'text-lg', icon: 'w-7 h-7' },
  '2xl': { box: 'w-24 h-24', text: 'text-2xl', icon: 'w-9 h-9' },
};

/**
 * Centralized Tevok Profile Avatar component (v0.5.6).
 *
 * Replaces all legacy emoji icons with:
 * 1. Validated real profile photo (Google Account photo or cropped/compressed upload)
 * 2. Dignified anonymous shield representation (for anonymous ranking participants)
 * 3. Clean neutral Navy & Gold monogram/silhouette default when no photo is set
 */
export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  photoUrl,
  displayName,
  size = 'md',
  shape = 'circle',
  anonymous = false,
  ring = true,
  className = '',
  alt,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const safeUrl = !anonymous && isSafeProfilePhotoUrl(photoUrl) ? photoUrl : null;

  useEffect(() => {
    setImgFailed(false);
  }, [safeUrl]);

  const sizeCfg = SIZE_CLASSES[size];
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const ringClass = ring
    ? anonymous
      ? 'ring-1 ring-slate-400/35 dark:ring-slate-500/35'
      : 'ring-1 ring-gold-400/45 dark:ring-gold-400/35'
    : '';

  if (anonymous) {
    return (
      <div
        className={`${sizeCfg.box} ${radiusClass} ${ringClass} shrink-0 overflow-hidden bg-gradient-to-br from-slate-200 to-slate-300 dark:from-[#162338] dark:to-[#0E1828] flex items-center justify-center text-slate-600 dark:text-slate-300 select-none ${className}`}
        aria-label={alt ?? 'Participante anônimo'}
      >
        <Shield className={sizeCfg.icon} aria-hidden="true" />
      </div>
    );
  }

  if (safeUrl && !imgFailed) {
    return (
      <div
        className={`${sizeCfg.box} ${radiusClass} ${ringClass} shrink-0 overflow-hidden bg-[#0F1E34] flex items-center justify-center ${className}`}
      >
        <img
          src={safeUrl}
          alt={alt ?? (displayName ? `Foto de ${displayName}` : 'Foto de perfil')}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const hasName = Boolean(displayName && displayName.trim().length > 0);
  const initials = getProfileInitials(displayName);

  return (
    <div
      className={`${sizeCfg.box} ${radiusClass} ${ringClass} shrink-0 overflow-hidden bg-gradient-to-br from-[#162A47] to-[#0C1829] flex items-center justify-center text-gold-200 font-semibold tracking-tight select-none ${className}`}
      aria-label={alt ?? (displayName ? `Avatar padrão de ${displayName}` : 'Avatar padrão')}
    >
      {hasName ? (
        <span className={sizeCfg.text}>{initials}</span>
      ) : (
        <User className={sizeCfg.icon} aria-hidden="true" />
      )}
    </div>
  );
};
