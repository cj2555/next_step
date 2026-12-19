import { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TextToSpeechProps {
  text: string;
  lang?: string;
  rate?: number;
  autoPlay?: boolean;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export const TextToSpeech = ({ 
  text, 
  lang = 'en-US', 
  rate = 0.8, 
  autoPlay = false,
  className = "",
  size = "default"
}: TextToSpeechProps) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (autoPlay && text && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, lang, rate, autoPlay]);

  const handleSpeak = () => {
    if (text && 'speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={handleSpeak}
      disabled={!('speechSynthesis' in window)}
      className={className}
    >
      <Volume2 className={`${iconSize} ${isSpeaking ? 'text-pte-teal' : 'text-pte-gray-medium'}`} />
    </Button>
  );
};
