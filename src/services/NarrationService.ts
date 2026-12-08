import narrationCues from '../data/narrationCues.json';
import { experiencePreferences, type NarrationVoice } from '../state/ExperiencePreferences';

export type NarrationCueId = keyof typeof narrationCues;

export interface NarrationCallbacks {
  readonly automatic?: boolean;
  /** Distinguishes separate visits to the same automatically narrated screen. */
  readonly automaticKey?: string;
  readonly onStart?: () => void;
  /** Normalized playback position used to keep sentence highlights in sync. */
  readonly onProgress?: (progress: number) => void;
  readonly onComplete?: () => void;
  readonly onError?: () => void;
  readonly onStop?: () => void;
  /** Completes the current narrated page when the player confirms a skip. */
  readonly onSkip?: () => void;
}

const LANGUAGE_TAGS: Readonly<Record<NarrationVoice, string>> = {
  can: 'zh-HK',
  pth: 'zh-CN',
  eng: 'en-US',
};

class NarrationService {
  private currentAudio: HTMLAudioElement | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentStopCallback: (() => void) | null = null;
  private currentSkipCallback: (() => void) | null = null;
  private readonly automaticStarts = new Set<string>();
  private pendingGestureCleanup: (() => void) | null = null;
  private readonly preloadedAudio = new Map<string, HTMLAudioElement>();
  private readonly playbackListeners = new Set<(playing: boolean) => void>();

  preload(cues: readonly NarrationCueId[]): void {
    if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return;
    const voice = experiencePreferences.getVoice();
    for (const cue of cues) {
      const url = this.audioUrl(cue, voice);
      if (this.preloadedAudio.has(url)) continue;
      const audio = new window.Audio(url);
      audio.preload = 'auto';
      audio.load();
      this.preloadedAudio.set(url, audio);
    }
  }

  /** Start a fresh playthrough without carrying auto-play history from the previous run. */
  resetAutomaticStarts(): void {
    this.stop();
    this.automaticStarts.clear();
  }

  play(cue: NarrationCueId, callbacks: NarrationCallbacks = {}): boolean {
    const automaticKey = callbacks.automaticKey ?? cue;
    if (callbacks.automatic === true && this.automaticStarts.has(automaticKey)) return false;
    this.stop();
    const voice = experiencePreferences.getVoice();
    if (typeof window !== 'undefined' && typeof window.Audio !== 'undefined') {
      return this.playRecordedAudio(cue, voice, callbacks);
    }
    return this.playSpeechFallback(cue, voice, callbacks);
  }

  stop(): void {
    const wasPlaying = this.isPlaying();
    const onStop = this.currentStopCallback;
    this.currentStopCallback = null;
    this.currentSkipCallback = null;
    this.pendingGestureCleanup?.();
    this.pendingGestureCleanup = null;
    if (this.currentAudio !== null) {
      this.currentAudio.pause();
      this.currentAudio.removeAttribute('src');
      this.currentAudio.load();
      this.currentAudio = null;
    }
    if (this.currentUtterance !== null && typeof window !== 'undefined') {
      window.speechSynthesis?.cancel();
      this.currentUtterance = null;
    }
    onStop?.();
    if (wasPlaying) this.notifyPlaybackChange();
  }

  /** Stop playback and run the same page-level completion path as a natural ending. */
  skip(): void {
    if (!this.isPlaying()) return;
    const onSkip = this.currentSkipCallback;
    this.currentSkipCallback = null;
    this.stop();
    onSkip?.();
  }

  isPlaying(): boolean {
    return this.currentAudio !== null || this.currentUtterance !== null;
  }

  onPlaybackChange(listener: (playing: boolean) => void): () => void {
    this.playbackListeners.add(listener);
    listener(this.isPlaying());
    return () => this.playbackListeners.delete(listener);
  }

  getTranscript(cue: NarrationCueId): string {
    return narrationCues[cue][experiencePreferences.getVoice()];
  }

  private playRecordedAudio(
    cue: NarrationCueId,
    voice: NarrationVoice,
    callbacks: NarrationCallbacks,
  ): boolean {
    const url = this.audioUrl(cue, voice);
    const cached = this.preloadedAudio.get(url);
    const audio =
      cached === undefined ? new window.Audio(url) : (cached.cloneNode(true) as HTMLAudioElement);
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.playbackRate = experiencePreferences.getNarrationPlaybackRate();
    let started = false;
    let finished = false;
    const automaticKey = callbacks.automaticKey ?? cue;
    let clearGestureRetry = (): void => undefined;
    const finish = (success: boolean): void => {
      if (finished) return;
      finished = true;
      clearGestureRetry();
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.currentStopCallback = null;
        this.currentSkipCallback = null;
        this.notifyPlaybackChange();
      }
      if (success) callbacks.onComplete?.();
      else callbacks.onError?.();
    };
    audio.addEventListener(
      'playing',
      () => {
        if (started) return;
        started = true;
        if (callbacks.automatic === true) this.automaticStarts.add(automaticKey);
        callbacks.onStart?.();
        callbacks.onProgress?.(0);
      },
      { once: true },
    );
    audio.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      callbacks.onProgress?.(Math.min(1, Math.max(0, audio.currentTime / audio.duration)));
    });
    audio.addEventListener('ended', () => finish(true), { once: true });
    audio.addEventListener(
      'error',
      () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.currentStopCallback = null;
          this.currentSkipCallback = null;
          this.notifyPlaybackChange();
        }
        if (!this.playSpeechFallback(cue, voice, callbacks, started)) finish(false);
      },
      { once: true },
    );
    this.currentAudio = audio;
    this.currentStopCallback = callbacks.onStop ?? null;
    this.currentSkipCallback = callbacks.onSkip ?? callbacks.onComplete ?? null;
    this.notifyPlaybackChange();
    const queueGestureRetry = (): void => {
      if (typeof window === 'undefined' || finished || this.currentAudio !== audio) {
        finish(false);
        return;
      }
      this.pendingGestureCleanup?.();
      const retry = (): void => {
        clearGestureRetry();
        if (finished || this.currentAudio !== audio) return;
        // Keep this call synchronous inside the trusted gesture for iPad Safari.
        void audio.play().catch(() => finish(false));
      };
      clearGestureRetry = (): void => {
        window.removeEventListener('pointerdown', retry, true);
        window.removeEventListener('keydown', retry, true);
        if (this.pendingGestureCleanup === clearGestureRetry) this.pendingGestureCleanup = null;
      };
      this.pendingGestureCleanup = clearGestureRetry;
      window.addEventListener('pointerdown', retry, true);
      window.addEventListener('keydown', retry, true);
    };
    void audio.play().catch(() => {
      if (callbacks.automatic === true && !started) queueGestureRetry();
      else finish(false);
    });
    return true;
  }

  private playSpeechFallback(
    cue: NarrationCueId,
    voice: NarrationVoice,
    callbacks: NarrationCallbacks,
    alreadyStarted = false,
  ): boolean {
    if (
      typeof window === 'undefined' ||
      window.speechSynthesis === undefined ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return false;
    }
    const language = LANGUAGE_TAGS[voice];
    const availableVoices = window.speechSynthesis.getVoices();
    const matchingVoice = availableVoices.find(
      (candidate) => candidate.lang.toLowerCase().replace('_', '-') === language.toLowerCase(),
    );
    if (availableVoices.length > 0 && matchingVoice === undefined) return false;
    const utterance = new SpeechSynthesisUtterance(narrationCues[cue][voice]);
    const automaticKey = callbacks.automaticKey ?? cue;
    utterance.lang = language;
    utterance.rate = experiencePreferences.getNarrationPlaybackRate();
    utterance.pitch = 1;
    if (matchingVoice !== undefined) utterance.voice = matchingVoice;
    this.currentUtterance = utterance;
    this.currentStopCallback = callbacks.onStop ?? null;
    this.currentSkipCallback = callbacks.onSkip ?? callbacks.onComplete ?? null;
    this.notifyPlaybackChange();
    utterance.onstart = () => {
      if (callbacks.automatic === true) this.automaticStarts.add(automaticKey);
      if (!alreadyStarted) callbacks.onStart?.();
      callbacks.onProgress?.(0);
    };
    utterance.onboundary = (event) => {
      if (utterance.text.length === 0) return;
      callbacks.onProgress?.(Math.min(1, Math.max(0, event.charIndex / utterance.text.length)));
    };
    utterance.onend = () => {
      if (this.currentUtterance !== utterance) return;
      this.currentUtterance = null;
      this.currentStopCallback = null;
      this.currentSkipCallback = null;
      this.notifyPlaybackChange();
      callbacks.onComplete?.();
    };
    utterance.onerror = () => {
      if (this.currentUtterance !== utterance) return;
      this.currentUtterance = null;
      this.currentStopCallback = null;
      this.currentSkipCallback = null;
      this.notifyPlaybackChange();
      callbacks.onError?.();
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
    return true;
  }

  private audioUrl(cue: NarrationCueId, voice: NarrationVoice): string {
    const base = typeof document === 'undefined' ? './' : document.baseURI;
    const transcript = narrationCues[cue][voice];
    let hash = 2166136261;
    for (let index = 0; index < transcript.length; index += 1) {
      hash ^= transcript.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    const revision = (hash >>> 0).toString(36);
    const url = new URL(`audio/narration/${voice}/${cue}.mp3`, base);
    url.searchParams.set('v', revision);
    return url.href;
  }

  private notifyPlaybackChange(): void {
    const playing = this.isPlaying();
    for (const listener of this.playbackListeners) listener(playing);
  }
}

export const narrationService = new NarrationService();
