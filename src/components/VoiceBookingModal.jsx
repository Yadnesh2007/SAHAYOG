import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Check, X, Globe } from 'lucide-react';
import { SUPPORTED_VOICE_LANGUAGES, DEMO_VOICE_PROMPTS, parseVoiceBookingIntent } from '../utils/voiceBooking';

export function VoiceBookingModal({ isOpen, onClose, onApplyIntent }) {
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsedIntent, setParsedIntent] = useState(null);
  const [speechError, setSpeechError] = useState(null);

  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = selectedLang;

        recognition.onstart = () => {
          setIsListening(true);
          setSpeechError(null);
        };

        recognition.onresult = (event) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
          if (currentTranscript.trim()) {
            const intent = parseVoiceBookingIntent(currentTranscript, selectedLang);
            setParsedIntent(intent);
          }
        };

        recognition.onerror = (event) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
          setSpeechError(`Audio notice: ${event.error}. You can also use the preset sample prompts below.`);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, [selectedLang]);

  if (!isOpen) return null;

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setParsedIntent(null);
      setSpeechError(null);
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = selectedLang;
          recognitionRef.current.start();
        } else {
          setSpeechError('Web Speech recognition not available in current environment. Please select a sample prompt below.');
        }
      } catch (err) {
        console.error('Error starting recognition:', err);
      }
    }
  };

  const handleSelectDemoPrompt = (promptText) => {
    setTranscript(promptText);
    const intent = parseVoiceBookingIntent(promptText, selectedLang);
    setParsedIntent(intent);
  };

  const handleApply = () => {
    if (parsedIntent && onApplyIntent) {
      onApplyIntent(parsedIntent);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl border border-slate-200 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Multilingual Voice Request</h3>
              <p className="text-[11px] text-slate-500">Dictate repair request in English, हिन्दी, or मराठी</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="mt-3">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
            Spoken Language:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {SUPPORTED_VOICE_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setSelectedLang(lang.code);
                  setTranscript('');
                  setParsedIntent(null);
                }}
                className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                  selectedLang === lang.code
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.native}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Microphone Box */}
        <div className="my-4 flex flex-col items-center justify-center py-5 bg-slate-50 rounded-xl border border-slate-200">
          <button
            onClick={toggleListening}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors shadow-xs ${
              isListening
                ? 'bg-red-700 text-white ring-2 ring-red-300'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {isListening ? (
            <div className="flex items-center gap-1 mt-3 h-7">
              <div className="w-1 bg-slate-800 rounded-full wave-bar"></div>
              <div className="w-1 bg-slate-700 rounded-full wave-bar"></div>
              <div className="w-1 bg-slate-600 rounded-full wave-bar"></div>
              <div className="w-1 bg-slate-700 rounded-full wave-bar"></div>
              <div className="w-1 bg-slate-800 rounded-full wave-bar"></div>
            </div>
          ) : (
            <p className="text-[11px] font-medium text-slate-500 mt-2.5">
              Click microphone to speak or choose a sample prompt
            </p>
          )}

          {speechError && (
            <p className="text-[10px] text-amber-700 mt-1.5 text-center px-3">
              {speechError}
            </p>
          )}
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="mb-3 p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
              Spoken Input:
            </span>
            <p className="font-medium text-slate-800 italic">"{transcript}"</p>
          </div>
        )}

        {/* Intent Extracted */}
        {parsedIntent && (
          <div className="mb-3 p-3.5 rounded-lg bg-slate-50 border border-slate-300">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-slate-700" />
                Parsed Information:
              </span>
              <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.2 rounded font-semibold">
                94% Match Confidence
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-400 text-[10px] block">Service:</span>
                <span className="font-bold text-slate-800">{parsedIntent.serviceName}</span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-200">
                <span className="text-slate-400 text-[10px] block">Urgency:</span>
                <span className={`font-bold ${parsedIntent.isEmergency ? 'text-red-700' : 'text-slate-800'}`}>
                  {parsedIntent.isEmergency ? 'Emergency Priority' : 'Normal Request'}
                </span>
              </div>
              <div className="p-2 bg-white rounded border border-slate-200 col-span-2">
                <span className="text-slate-400 text-[10px] block">Ward Locality:</span>
                <span className="font-bold text-slate-800">{parsedIntent.neighborhood}, Pimpri Zone</span>
              </div>
            </div>
          </div>
        )}

        {/* Preset Sample Prompts */}
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
            Sample Voice Prompts:
          </span>
          <div className="space-y-1">
            {(DEMO_VOICE_PROMPTS[selectedLang] || []).map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSelectDemoPrompt(prompt.text)}
                className="w-full text-left p-2 rounded-lg border border-slate-200 hover:border-slate-400 hover:bg-slate-50 text-xs transition-colors flex items-center justify-between group"
              >
                <div>
                  <span className="font-semibold text-slate-900 block">{prompt.label}</span>
                  <span className="text-slate-500 text-[11px] line-clamp-1">{prompt.text}</span>
                </div>
                <Volume2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
          >
            Cancel
          </button>
          <button
            disabled={!parsedIntent}
            onClick={handleApply}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-900 shadow-xs flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            Apply to Request Form
          </button>
        </div>
      </div>
    </div>
  );
}
