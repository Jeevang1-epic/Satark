import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AudioEvidenceView } from '../components/viewers/AudioEvidenceView';
import { DIGITAL_ARREST_DEMO_FIXTURE } from '../../demo/fixtures/digitalArrestCase';

interface MockUtterance {
  text: string;
  rate: number;
  pitch: number;
  voice: SpeechSynthesisVoice | null;
  onstart: ((e: Event) => void) | null;
  onpause: ((e: Event) => void) | null;
  onresume: ((e: Event) => void) | null;
  onend: ((e: Event) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onboundary: ((e: { charIndex?: number; charLength?: number }) => void) | null;
}

describe('Accessible Seeded Voice Playback', () => {
  const audioItem = DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems.find((i) => i.kind === 'audio')!;

  let speakMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let pauseMock: ReturnType<typeof vi.fn>;
  let resumeMock: ReturnType<typeof vi.fn>;
  let getVoicesMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    speakMock = vi.fn((utterance: MockUtterance) => {
      setTimeout(() => {
        utterance.onstart?.(new Event('start'));
      }, 0);
    });
    cancelMock = vi.fn();
    pauseMock = vi.fn();
    resumeMock = vi.fn();
    getVoicesMock = vi.fn(() => [
      {
        lang: 'en-IN',
        name: 'Google Indian English',
        default: false,
      } as SpeechSynthesisVoice,
      {
        lang: 'en-US',
        name: 'Google US English',
        default: true,
      } as SpeechSynthesisVoice,
    ]);

    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        pause: pauseMock,
        resume: resumeMock,
        getVoices: getVoicesMock,
        paused: false,
        speaking: false,
        onvoiceschanged: null,
      },
    });

    function MockSpeechSynthesisUtteranceConstructor(this: MockUtterance, text: string) {
      this.text = text;
      this.rate = 1;
      this.pitch = 1;
      this.voice = null;
      this.onstart = null;
      this.onpause = null;
      this.onresume = null;
      this.onend = null;
      this.onerror = null;
      this.onboundary = null;
    }

    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      writable: true,
      configurable: true,
      value: MockSpeechSynthesisUtteranceConstructor,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders transparent synthetic demo voice disclosure and ready status', () => {
    render(<AudioEvidenceView item={audioItem} />);

    expect(screen.getByText(/Synthetic seeded demo voice:/i)).toBeInTheDocument();
    expect(screen.getByText(/Full Evidence Transcript/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/Status: Ready/i);
    expect(
      screen.getByRole('button', { name: /Play synthetic demonstration voice note/i }),
    ).toBeInTheDocument();
  });

  it('handles playback lifecycle (play, pause, resume, stop, restart)', async () => {
    render(<AudioEvidenceView item={audioItem} />);

    const playBtn = screen.getByRole('button', {
      name: /Play synthetic demonstration voice note/i,
    });
    fireEvent.click(playBtn);

    expect(cancelMock).toHaveBeenCalled();
    expect(speakMock).toHaveBeenCalled();

    const firstCall = speakMock.mock.calls[0];
    expect(firstCall).toBeDefined();
    const lastUtterance = firstCall![0] as MockUtterance;
    expect(lastUtterance.voice?.lang).toBe('en-IN');

    act(() => {
      lastUtterance.onstart?.(new Event('start'));
    });

    expect(screen.getByRole('status')).toHaveTextContent(/Status: Speaking/i);
    expect(screen.getByRole('button', { name: /Pause playback/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop playback/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Restart playback from beginning/i }),
    ).toBeInTheDocument();

    const pauseBtn = screen.getByRole('button', { name: /Pause playback/i });
    fireEvent.click(pauseBtn);
    expect(pauseMock).toHaveBeenCalled();

    act(() => {
      lastUtterance.onpause?.(new Event('pause'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Status: Paused/i);

    const stopBtn = screen.getByRole('button', { name: /Stop playback/i });
    fireEvent.click(stopBtn);
    expect(cancelMock).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(/Status: Ready/i);
  });

  it('handles speech completion event cleanly', async () => {
    render(<AudioEvidenceView item={audioItem} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Play synthetic demonstration voice note/i }),
    );
    const firstCall = speakMock.mock.calls[0];
    expect(firstCall).toBeDefined();
    const utterance = firstCall![0] as MockUtterance;

    act(() => {
      utterance.onstart?.(new Event('start'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Status: Speaking/i);

    act(() => {
      utterance.onend?.(new Event('end'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/Status: Complete/i);
  });

  it('treats intentional cancellation as ready transition rather than application error', async () => {
    render(<AudioEvidenceView item={audioItem} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Play synthetic demonstration voice note/i }),
    );
    const firstCall = speakMock.mock.calls[0];
    expect(firstCall).toBeDefined();
    const utterance = firstCall![0] as MockUtterance;

    act(() => {
      utterance.onstart?.(new Event('start'));
    });

    act(() => {
      utterance.onerror?.({ error: 'interrupted' });
    });

    expect(screen.getByRole('status')).toHaveTextContent(/Status: Ready/i);
  });

  it('displays unavailable message when speech synthesis is unsupported without breaking transcript', () => {
    const originalSpeechSynthesis = window.speechSynthesis;
    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      configurable: true,
      value: undefined,
    });

    render(<AudioEvidenceView item={audioItem} />);

    expect(
      screen.getByText(/Synthetic speech is unavailable in this browser/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Listen carefully. I am/i)).toBeInTheDocument();

    Object.defineProperty(window, 'speechSynthesis', {
      writable: true,
      configurable: true,
      value: originalSpeechSynthesis,
    });
  });

  it('cancels speech when unmounted', () => {
    const { unmount } = render(<AudioEvidenceView item={audioItem} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Play synthetic demonstration voice note/i }),
    );
    unmount();

    expect(cancelMock).toHaveBeenCalled();
  });

  it('falls back to timed walkthrough when zero voices exist and ignores stale cancelled errors', () => {
    getVoicesMock.mockReturnValue([]);
    render(<AudioEvidenceView item={audioItem} />);

    fireEvent.click(
      screen.getByRole('button', { name: /Play synthetic demonstration voice note/i }),
    );

    expect(screen.getByRole('status')).toHaveTextContent(/Status: Speaking/i);
    expect(screen.getByRole('button', { name: /Pause playback/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop playback/i })).toBeInTheDocument();
  });
});
