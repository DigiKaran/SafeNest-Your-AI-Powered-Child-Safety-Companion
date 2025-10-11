
"use client";

import { useState, useRef, FormEvent, useEffect } from "react";
import {
  voiceAssistantForKids,
  type VoiceAssistantForKidsOutput,
} from "@/ai/flows/voice-assistant-for-kids";
import {
  identifyObject,
  type IdentifyObjectOutput,
} from "@/ai/flows/identify-object";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Bot,
  User,
  CornerDownLeft,
  Loader2,
  PlayCircle,
  PauseCircle,
  Camera,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ReactMarkdown from "react-markdown";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "../ui/separator";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";

interface Message {
  role: "user" | "assistant";
  text: string;
  audio?: string;
}

export function VoiceAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi! I'm Safey. You can ask me a question, or click 'Start Live Detection' to have me identify objects around you!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // Camera and object detection state
  const [isMounted, setIsMounted] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [lastDetectionResult, setLastDetectionResult] = useState<IdentifyObjectOutput | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Set mounted state after initial render
  useEffect(() => {
    setIsMounted(true);
  }, []);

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

  // Stop detection when component unmounts
  useEffect(() => {
    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      // Also stop camera stream
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [])

  const startLiveDetection = async () => {
    if (isDetecting) {
        // Stop detection
        setIsDetecting(false);
        if (detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current);
        }
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setHasCameraPermission(false);
        setLastDetectionResult(null);
        return;
    }

    // Start detection
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
            setIsDetecting(true);
            detectionIntervalRef.current = setInterval(handleCaptureAndDescribe, 5000); // Capture every 5 seconds
        }
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this feature.',
      });
    }
  };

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
  };

  const handleCaptureAndDescribe = async () => {
    if (!videoRef.current || isCapturing) return;
    setIsCapturing(true);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      setIsCapturing(false);
      return;
    }
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await identifyObject({ photoDataUri });
      setLastDetectionResult(result);
      // Optional: uncomment to speak every detection result
      // if (result.description) {
      //   await speakAndDisplay(result.description);
      // }
    } catch (error) {
      console.error("Error identifying object:", error);
      setLastDetectionResult({
        description: "I'm having trouble seeing clearly right now.",
        safetyAssessment: { isSafe: true, reason: "Let's try again in a moment." }
      });
    } finally {
      setIsCapturing(false);
    }
  };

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
    <div className="h-full flex flex-col md:flex-row gap-4 max-w-6xl mx-auto w-full">
      <div className="flex-1 flex flex-col">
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
                      p: ({ node, ...props }) => <p className="my-0" {...props} />,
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
                  <Loader2 className="h-4 w-4 animate-spin" />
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
      </div>
      
      <Separator orientation="vertical" className="hidden md:flex" />
      <Separator orientation="horizontal" className="md:hidden" />

      {isMounted && (
        <div className="flex flex-col gap-4 md:w-1/3">
          <Button variant="outline" onClick={startLiveDetection} disabled={loading} className="w-full">
              <Camera className="mr-2 h-4 w-4" />
              {isDetecting ? "Stop Live Detection" : "Start Live Detection"}
          </Button>
          <Card className="flex-grow flex flex-col">
              <CardContent className="p-2 flex-grow">
                  <video ref={videoRef} className="w-full aspect-video rounded-md bg-black" autoPlay muted playsInline />
                  {isDetecting && (
                      <div className="mt-2 space-y-2">
                          {isCapturing && !lastDetectionResult && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground p-2">
                                  <Loader2 className="h-4 w-4 animate-spin"/>
                                  <span>Looking...</span>
                              </div>
                          )}
                          {lastDetectionResult && (
                            <Alert variant={lastDetectionResult.safetyAssessment.isSafe ? "default" : "destructive"}>
                              {lastDetectionResult.safetyAssessment.isSafe ? (
                                  <ShieldCheck className="h-4 w-4" />
                              ) : (
                                  <ShieldAlert className="h-4 w-4" />
                              )}
                              <AlertTitle className="flex justify-between items-center">
                                  <span>{lastDetectionResult.description}</span>
                                  <Badge variant={lastDetectionResult.safetyAssessment.isSafe ? "secondary" : "destructive"}>
                                      {lastDetectionResult.safetyAssessment.isSafe ? "Safe" : "Unsafe"}
                                  </Badge>
                              </AlertTitle>
                              <AlertDescription>
                                {lastDetectionResult.safetyAssessment.reason}
                              </AlertDescription>
                          </Alert>
                          )}
                      </div>
                  )}
                  {!isDetecting && hasCameraPermission && (
                      <Alert variant="destructive" className="mt-2">
                          <Camera className="h-4 w-4" />
                          <AlertTitle>Camera Disabled</AlertTitle>
                          <AlertDescription>
                              Live detection is stopped.
                          </AlertDescription>
                      </Alert>
                  )}
                  {!hasCameraPermission && !isDetecting && (
                        <div className="h-full flex flex-col items-center justify-center text-center p-4">
                            <Camera className="h-10 w-10 text-muted-foreground mb-2"/>
                            <p className="text-muted-foreground text-sm">Start live detection to see a preview.</p>
                        </div>
                  )}
              </CardContent>
          </Card>
        </div>
      )}

      <audio ref={audioRef} className="hidden" />
    </div>
  );
}

