import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Mic, MicOff, Send } from 'lucide-react';
import { Button } from '../../../components/ui';

const MAX_LENGTH = 300;

export function ChatComposer({ value, onChange, onSubmit, disabled = false }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognitionApi =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  function toggleVoice() {
    if (!SpeechRecognitionApi || disabled) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognitionApi();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || '')
        .join(' ')
        .trim()
        .slice(0, MAX_LENGTH);
      if (transcript) {
        onChange(transcript);
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && value.trim().length >= 2) {
        onSubmit();
      }
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim().length >= 2) {
          onSubmit();
        }
      }}
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border-strong)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-card)',
      }}
      className="border px-3.5 py-2.5 flex items-end gap-2.5"
    >
      <MessageSquare
        className="w-4 h-4 shrink-0 mb-2.5 hidden sm:block"
        style={{ color: 'var(--color-text-secondary)' }}
        aria-hidden="true"
      />

      <div className="flex-1 min-w-0">
        <label htmlFor="krikbuzz-ai-composer" className="sr-only">
          Ask Krikbuzz AI a question about the match
        </label>
        <textarea
          id="krikbuzz-ai-composer"
          rows={1}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            listening
              ? 'Listening for your cricket question...'
              : 'Ask about scores, players, partnerships, or match analysis...'
          }
          style={{
            color: 'var(--color-text-primary)',
            backgroundColor: 'transparent',
          }}
          className="w-full resize-none py-1.5 text-[15px] focus:outline-none placeholder:opacity-65 disabled:opacity-60"
        />
      </div>

      {SpeechRecognitionApi && (
        <Button
          type="button"
          variant={listening ? 'danger' : 'ghost'}
          size="sm"
          disabled={disabled}
          onClick={toggleVoice}
          aria-pressed={listening}
          aria-label={listening ? 'Stop voice input' : 'Ask with voice'}
          title={listening ? 'Stop listening' : 'Voice Ask the match'}
          className="shrink-0"
        >
          {listening ? (
            <MicOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Mic className="w-4 h-4" aria-hidden="true" />
          )}
        </Button>
      )}

      <Button
        type="submit"
        size="sm"
        disabled={disabled || value.trim().length < 2}
        aria-label="Send question"
        className="shrink-0"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
