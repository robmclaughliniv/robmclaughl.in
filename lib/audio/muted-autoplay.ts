export class MutedAutoplay {
  static prefersReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  static createElement(): HTMLVideoElement {
    const media = document.createElement('video');
    media.preload = 'auto';
    media.playsInline = true;
    media.setAttribute('playsinline', '');
    MutedAutoplay.silence(media);
    return media;
  }

  static silence(media: HTMLMediaElement): void {
    media.defaultMuted = true;
    media.muted = true;
    media.setAttribute('muted', '');
  }

  static async playMuted(media: HTMLMediaElement): Promise<boolean> {
    MutedAutoplay.silence(media);
    return MutedAutoplay.start(media);
  }

  static async playAudible(media: HTMLMediaElement): Promise<boolean> {
    media.muted = false;
    media.removeAttribute('muted');
    return MutedAutoplay.start(media);
  }

  private static async start(media: HTMLMediaElement): Promise<boolean> {
    try {
      await media.play();
      return !media.paused;
    } catch {
      return false;
    }
  }
}
