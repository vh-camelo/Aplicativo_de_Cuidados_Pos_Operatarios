
import { useState, useEffect, useRef } from "react";
import { Volume2, Square } from "lucide-react";

interface SpeakButtonProps {
  text: string;
  className?: string;
  rate?: number;
}

export function SpeakButton({
  text,
  className = "",
  rate = 0.9,
}: SpeakButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const utteranceRef =
    useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  useEffect(() => {
    return () => {
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;

        window.speechSynthesis.cancel();

        utteranceRef.current = null;
      }
    };
  }, []);

  const handleSpeak = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();

    if (!isSupported || !text.trim()) return;

    const synth = window.speechSynthesis;

    // Interrompe a reprodução atual
    if (isSpeaking) {
      synth.cancel();
      utteranceRef.current = null;
      setIsSpeaking(false);
      return;
    }

    // Evita a reprodução simultânea de textos
    synth.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = "pt-BR";
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;

    // Prioriza uma voz em português brasileiro
    const voices = synth.getVoices();

    const portugueseVoice = voices.find(
      (voice) =>
        voice.lang.toLowerCase() === "pt-br"
    );

    if (portugueseVoice) {
      utterance.voice = portugueseVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    const finish = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    utteranceRef.current = utterance;

    synth.speak(utterance);
  };

  if (!isSupported || !text.trim()) return null;

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={
        isSpeaking
          ? "Interromper leitura"
          : `Ouvir: ${text}`
      }
      aria-pressed={isSpeaking}
      title={
        isSpeaking
          ? "Interromper leitura"
          : "Ouvir texto"
      }
      className={`
        w-8 h-8 shrink-0
        rounded-xl
        flex items-center justify-center
        transition-all duration-200
        active:scale-95
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#0D9488]
        ${
          isSpeaking
            ? "bg-[#065F46] text-white"
            : "bg-[#E8F4EE] text-[#065F46] hover:bg-[#DDF2E9]"
        }
        ${className}
      `}
    >
      {isSpeaking ? (
        <Square
          className="w-4 h-4"
          strokeWidth={1.8}
        />
      ) : (
        <Volume2
          className="w-4 h-4"
          strokeWidth={1.8}
        />
      )}
    </button>
  );
}
