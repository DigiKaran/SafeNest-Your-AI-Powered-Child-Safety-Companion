"use client";

import { useState, useRef, FormEvent, useEffect } from "react";
import {
  voiceAssistantForKids,
  type VoiceAssistantForKidsOutput,
} from "@/ai/flows/voice-assistant-for-kids";
import { identifyObject } from "@/ai/flows/identify-object";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, User, CornerDownLeft, Loader2, PlayCircle, PauseCircle, Camera, Sparkles } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "../ui/separator";

interface Message {
  role: "user" | "assistant";
  text: string;
  audio?: string;
}

export function VoiceAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi! I'm Safey. You can ask me a question, or click 'What's this?' to have me identify an object!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // Camera state
  const [isDetecting, setIsDetecting] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  // Handle audio playback state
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

  // Handle Camera permission and activation
  useEffect(() => {
    const getCameraPermission = async () => {
      if (!isDetecting) {
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        setIsDetecting(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
       if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
       }
    }
  }, [isDetecting, toast]);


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

  const speakAndDisplay = async (text: string) => {
     try {
       const result = await voiceAssistantForKids({ query: `Please say the following sentence for me: "${text}"` });
       const assistantMessage: Message = {
         role: "assistant",
         text: text,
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
            text: "Oops! I had a little trouble speaking. Please try again.",
        };
        setMessages((prev) => [...prev, errorMessage]);
     }
  }


  const handleCaptureAndDescribe = async () => {
    if (!videoRef.current) return;
    setLoading(true);
    setIsDetecting(false);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        setLoading(false);
        return;
    };
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    const userMessage: Message = { role: "user", text: "What's this object?" };
    setMessages((prev) => [...prev, userMessage]);

    try {
        const result = await identifyObject({ photoDataUri });
        await speakAndDisplay(result.description);
    } catch (error) {
        console.error("Error identifying object:", error);
        await speakAndDisplay("Sorry, I couldn't quite see that. Let's try again!");
    } finally {
        setLoading(false);
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || isDetecting) return;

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

       {isDetecting && (
        <div className="mb-4 p-4 border rounded-lg bg-muted/50 space-y-4">
            <video ref={videoRef} className="w-full aspect-video rounded-md bg-black" autoPlay muted />
            {hasCameraPermission ? (
                 <Button onClick={handleCaptureAndDescribe} disabled={loading} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {loading ? "Describing..." : "Describe Object"}
                </Button>
            ) : (
                 <Alert variant="destructive">
                    <Camera className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access to use this feature. You may need to refresh the page.
                    </AlertDescription>
                </Alert>
            )}
        </div>
      )}


      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Safey a question..."
          className="flex-grow"
          disabled={loading || isDetecting}
        />
        <Button type="submit" disabled={loading || isDetecting}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CornerDownLeft className="h-4 w-4" />
          )}
          <span className="sr-only">Send</span>
        </Button>
      </form>
       <Separator className="my-4" />
        <Button variant="outline" onClick={() => setIsDetecting(!isDetecting)} disabled={loading} className="w-full">
            <Camera className="mr-2 h-4 w-4" />
            {isDetecting ? "Close Camera" : "What's this? (Object Detection)"}
        </Button>
      <audio ref={audioRef} className="hidden" />
    </div>
  );
}
