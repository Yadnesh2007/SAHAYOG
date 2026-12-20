import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Square,
  Sparkles,
  Check,
  X,
  RotateCcw,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  SUPPORTED_VOICE_LANGUAGES,
  LOCALE_BY_APP_LANG,
  VOICE_UI_COPY,
  DEMO_VOICE_PROMPTS,
  parseVoiceBookingIntent,
  speakText,
  stopSpeaking,
} from '../utils/voiceBooking';
import { useLanguage } from '../context/LanguageContext';

export function VoiceBookingModal({ isOpen, onClose, onApplyIntent }) {
  if (!isOpen) return null;
  return <VoiceBookingModalInner onClose={onClose} onApplyIntent={onApplyIntent} />;
}

function VoiceBookingModalInner({ onClose, onApplyIntent }) {
  const { currentLang } = useLanguage();
  const [langOverride, setLangOverride] = useState(null);
  const selectedLang = langOverride || LOCALE_BY_APP_LANG[currentLang] || 'en-IN';
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState(null);
  const [speechSupported] = useState(() =>
    typeof window !== 'undefined'
      ? Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
      : false
  );
  const [speakingKey, setSpeakingKey] = useState(null); // 'summary' | `prompt-${idx}` | null
  const [audioLevels, setAudioLevels] = useState([0.2, 0.35, 0.5, 0.3, 0.2]);

  const recognitionRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const finalBufferRef = useRef('');
  const shouldKeepListeningRef = useRef(false);

  const copy = VOICE_UI_COPY[selectedLang] || VOICE_UI_COPY['en-IN'];

  // Stop live microphone waveform monitor
  const stopAudioMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => track.stop());
      audioStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevels([0.2, 0.35, 0.5, 0.3, 0.2]);
  }, []);

  // Start live microphone waveform monitor via Web Audio API
  const startAudioMeter = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const update = () => {
        analyser.getByteFrequencyData(data);
        const slices = [2, 5, 9, 13, 17].map((idx) => {
          const raw = (data[idx] || 0) / 255;
          return Math.max(0.18, Math.min(1, raw * 1.4));
        });
        setAudioLevels(slices);
        rafRef.current = requestAnimationFrame(update);
      };
      rafRef.current = requestAnimationFrame(update);
    } catch {
      // Non-fatal: SpeechRecognition may still run or handle permission denial itself
    }
  }, []);

  // Stop speech recognition + audio meter + TTS cleanly
  const stopAllAudio = useCallback(() => {
    shouldKeepListeningRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      recognitionRef.current = null;
    }
    stopAudioMeter();
    stopSpeaking();
    setIsListening(false);
    setInterimTranscript('');
    setSpeakingKey(null);
  }, [stopAudioMeter]);

  // Cleanup audio and speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // Close modal with Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        stopAllAudio();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, stopAllAudio]);

  // Derive parsed intent live whenever spoken/typed text or language changes
  const combinedTranscript = [transcript, interimTranscript].filter(Boolean).join(' ').trim();
  const parsedIntent = useMemo(
    () => (combinedTranscript ? parseVoiceBookingIntent(combinedTranscript, selectedLang) : null),
    [combinedTranscript, selectedLang]
  );

  const startListening = () => {
    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setSpeechError(copy.micUnavailable);
      return;
    }

    stopSpeaking();
    setSpeakingKey(null);
    setSpeechError(null);

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = selectedLang;

      finalBufferRef.current = transcript.trim();
      shouldKeepListeningRef.current = true;

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
        startAudioMeter();
      };

      recognition.onresult = (event) => {
        let newFinals = '';
        let newInterim = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            newFinals += `${piece} `;
          } else {
            newInterim += piece;
          }
        }

        if (newFinals.trim()) {
          finalBufferRef.current = [finalBufferRef.current, newFinals.trim()]
            .filter(Boolean)
            .join(' ');
          setTranscript(finalBufferRef.current);
        }
        setInterimTranscript(newInterim.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'aborted') return;

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          shouldKeepListeningRef.current = false;
          setSpeechError(copy.micDenied);
        } else if (event.error === 'audio-capture') {
          shouldKeepListeningRef.current = false;
          setSpeechError(copy.micUnavailable);
        } else if (event.error === 'no-speech') {
          setSpeechError(`${copy.micErrorPrefix} no-speech`);
        } else {
          setSpeechError(`${copy.micErrorPrefix} ${event.error}`);
        }
        setIsListening(false);
        stopAudioMeter();
      };

      recognition.onend = () => {
        setInterimTranscript('');
        if (shouldKeepListeningRef.current) {
          // Keep dictation active smoothly if browser auto-ends on silence
          try {
            recognition.start();
            return;
          } catch {
            shouldKeepListeningRef.current = false;
          }
        }
        setIsListening(false);
        stopAudioMeter();
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      shouldKeepListeningRef.current = false;
      setIsListening(false);
      stopAudioMeter();
      setSpeechError(
        err?.name === 'NotAllowedError'
          ? copy.micDenied
          : `${copy.micErrorPrefix} ${err?.message || 'unable to start microphone'}`
      );
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopAllAudio();
    } else {
      startListening();
    }
  };

  const handleLanguageChange = (nextLang) => {
    if (isListening) {
      stopAllAudio();
    } else {
      stopSpeaking();
      setSpeakingKey(null);
    }
    setLangOverride(nextLang);
    setTranscript('');
    setInterimTranscript('');
    finalBufferRef.current = '';
    setSpeechError(null);
  };

  const handleClear = () => {
    if (isListening) stopAllAudio();
    setTranscript('');
    setInterimTranscript('');
    finalBufferRef.current = '';
    setSpeechError(null);
  };

  const handleSelectDemoPrompt = (promptText) => {
    if (isListening) stopAllAudio();
    finalBufferRef.current = promptText;
    setInterimTranscript('');
    setTranscript(promptText);
    setSpeechError(null);
  };

  const handleSpeakToggle = (key, text, e) => {
    if (e) e.stopPropagation();
    if (speakingKey === key) {
      stopSpeaking();
      setSpeakingKey(null);
      return;
    }

    speakText(text, selectedLang, {
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey(null),
      onError: () => setSpeakingKey(null),
    });
  };

  const handleApply = (autoMatch = false) => {
    if (!parsedIntent || !onApplyIntent) return;
    stopAllAudio();
    onApplyIntent(parsedIntent, { autoMatch });
    onClose();
  };

  const confidencePercent = parsedIntent ? Math.round(parsedIntent.confidence * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopAllAudio();
          onClose();
        }
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-5 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
                isListening
                  ? 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{copy.title}</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopAllAudio();
              onClose();
            }}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close voice modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="mt-3">
          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
            {copy.languageLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {SUPPORTED_VOICE_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                  selectedLang === lang.code
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.native}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Microphone Capture Box */}
        <div className="my-4 flex flex-col items-center justify-center py-5 px-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={toggleListening}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-xs ${
              isListening
                ? 'bg-red-700 hover:bg-red-800 text-white ring-4 ring-red-200 dark:ring-red-900/60 scale-105'
                : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-95'
            }`}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {isListening ? (
            <div className="flex flex-col items-center mt-3 gap-1.5">
              <div className="flex items-end gap-1.5 h-7">
                {audioLevels.map((lvl, idx) => (
                  <div
                    key={idx}
                    className="w-1.5 bg-red-600 rounded-full transition-all duration-75"
                    style={{ height: `${Math.round(lvl * 28)}px` }}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-red-700 dark:text-red-400">{copy.listening}</span>
            </div>
          ) : (
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-2.5 text-center">
              {speechSupported ? copy.tapToSpeak : copy.micUnavailable}
            </p>
          )}

          {speechError && (
            <div className="mt-2.5 flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-lg px-2.5 py-1.5 max-w-full">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <span className="leading-snug">{speechError}</span>
            </div>
          )}
        </div>

        {/* Live Editable Transcript Box */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="voice-transcript-input"
              className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
            >
              {copy.spokenInputLabel}
            </label>
            {combinedTranscript && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                {copy.clear}
              </button>
            )}
          </div>
          <textarea
            id="voice-transcript-input"
            rows={2}
            value={transcript}
            onChange={(e) => {
              finalBufferRef.current = e.target.value;
              setInterimTranscript('');
              setTranscript(e.target.value);
            }}
            placeholder={copy.placeholder}
            className="w-full p-2.5 text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-800 dark:focus:ring-slate-400"
          />
          {interimTranscript && (
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 italic px-1">
              …{interimTranscript}
            </p>
          )}
        </div>

        {/* Extracted Intent Preview */}
        {parsedIntent ? (
          <div className="mb-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2 gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-slate-700 dark:text-slate-300" />
                {copy.parsedTitle}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) =>
                    handleSpeakToggle('summary', copy.speakSummary(parsedIntent), e)
                  }
                  className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 flex items-center gap-1 transition-colors"
                  title={copy.listenSummary}
                >
                  {speakingKey === 'summary' ? (
                    <>
                      <Square className="w-2.5 h-2.5 fill-current" />
                      {copy.stopAudio}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3" />
                      {copy.listenSummary}
                    </>
                  )}
                </button>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    parsedIntent.hasServiceMatch
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {confidencePercent}% {copy.confidenceSuffix}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 text-[10px] block">{copy.serviceLabel}</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">{parsedIntent.serviceName}</span>
              </div>
              <div className="p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 text-[10px] block">{copy.urgencyLabel}</span>
                <span
                  className={`font-bold ${
                    parsedIntent.isEmergency ? 'text-red-700 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {parsedIntent.isEmergency ? copy.emergencyText : copy.normalText}
                </span>
              </div>
              <div className="p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 text-[10px] block">{copy.localityLabel}</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {parsedIntent.neighborhood}, {copy.localitySuffix}
                </span>
                {!parsedIntent.neighborhoodDetected && (
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {copy.localityDefaultNote}
                  </span>
                )}
              </div>
              <div className="p-2 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 text-[10px] block flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  {copy.timeLabel}
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {parsedIntent.preferredTimeLabel || '18:30'}
                </span>
              </div>
            </div>

            {!parsedIntent.hasServiceMatch && (
              <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-2">{copy.noMatchHint}</p>
            )}
          </div>
        ) : null}

        {/* Preset Sample Prompts */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
            {copy.sampleTitle}
          </span>
          <div className="space-y-1">
            {(DEMO_VOICE_PROMPTS[selectedLang] || []).map((prompt, i) => {
              const pKey = `prompt-${i}`;
              const isPlaying = speakingKey === pKey;
              return (
                <div
                  key={pKey}
                  onClick={() => handleSelectDemoPrompt(prompt.text)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectDemoPrompt(prompt.text);
                    }
                  }}
                  className="w-full text-left p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">{prompt.label}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] line-clamp-1">{prompt.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleSpeakToggle(pKey, prompt.text, e)}
                    className={`p-1.5 rounded-md border flex-shrink-0 transition-colors ${
                      isPlaying
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                    title={isPlaying ? copy.stopAudio : copy.listenSummary}
                    aria-label={isPlaying ? copy.stopAudio : `Play ${prompt.label}`}
                  >
                    {isPlaying ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              onClose();
            }}
            className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          >
            {copy.cancel}
          </button>
          <button
            type="button"
            disabled={!parsedIntent}
            onClick={() => handleApply(false)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-300 dark:border-slate-700 shadow-2xs flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            {copy.applyForm}
          </button>
          <button
            type="button"
            disabled={!parsedIntent}
            onClick={() => handleApply(true)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed border border-slate-900 dark:border-slate-100 shadow-xs flex items-center gap-1.5"
          >
            <span>{copy.autoAllocate}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
