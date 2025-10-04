"use client";

import { useState, useRef, FormEvent, useEffect } from "react";
import {
  voiceAssistantForKids,
  type VoiceAssistantForKidsOutput,
} from "@/ai/flows/voice-assistant-for-kids";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, User, CornerDownLeft, Loader2, PlayCircle, PauseCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  text: string;
  audio?: string;
}

export function VoiceAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi! I'm Safey. You can ask me a question, ask for a story, or anything else!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("pause", handlePause);
    audioElement.addEventListener("ended", handleEnded);

    return () => {
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("pause", handlePause);
      audioElement.removeEventListener("ended", handleEnded);
    };
  }, []);

  const handlePlayPauseAudio = (audioDataUri: string) => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    if (currentAudio === audioDataUri && isPlaying) {
      audioElement.pause();
    } else {
      if (currentAudio !== audioDataUri) {
        audioElement.src = audioDataUri;
        setCurrentAudio(audioDataUri);
      }
      audioElement.play();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const result: VoiceAssistantForKidsOutput = await voiceAssistantForKids({
        query: input,
      });
      const assistantMessage: Message = {
        role: "assistant",
        text: result.response,
        audio: result.audio,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      
      const audioElement = audioRef.current;
      if (audioElement && result.audio) {
        audioElement.src = result.audio;
        setCurrentAudio(result.audio);
        audioElement.play();
      }

    } catch (error) {
      console.error("Error with voice assistant:", error);
      const errorMessage: Message = {
        role: "assistant",
        text: "Oops! I had a little trouble thinking. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto w-full">
      <ScrollArea className="flex-grow mb-4 pr-4">
        <div className="space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                message.role === "user" ? "justify-end" : ""
              }`}
            >
              {message.role === "assistant" && (
                <Avatar>
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={`rounded-lg p-3 max-w-md prose prose-sm ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <ReactMarkdown
                  components={{
                    p: ({node, ...props}) => <p className="my-0" {...props} />,
                  }}
                >{message.text}</ReactMarkdown>
                {message.audio && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handlePlayPauseAudio(message.audio!)}
                    className="mt-2 -ml-2"
                  >
                    {isPlaying && currentAudio === message.audio ? (
                      <PauseCircle className="mr-2 h-4 w-4" />
                    ) : (
                      <PlayCircle className="mr-2 h-4 w-4" />
                    )}
                    {isPlaying && currentAudio === message.audio ? "Pause" : "Play"} Sound
                  </Button>
                )}
              </div>
              {message.role === "user" && (
                <Avatar>
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {loading && (
             <div className="flex items-start gap-3">
                 <Avatar>
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
                <div className="rounded-lg p-3 bg-muted flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin"/>
                    <span>Safey is thinking...</span>
                </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Safey a question..."
          className="flex-grow"
          disabled={loading}
        />
        <Button type="submit" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CornerDownLeft className="h-4 w-4" />
          )}
          <span className="sr-only">Send</span>
        </Button>
      </form>
      <audio ref={audioRef} className="hidden" />
    </div>
  );
}
