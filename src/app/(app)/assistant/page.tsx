import { VoiceAssistant } from "@/components/assistant/voice-assistant";
import { Separator } from "@/components/ui/separator";

export default function AssistantPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 h-full flex flex-col">
       <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Talk to Safey
        </h2>
      </div>
      <p className="text-muted-foreground">
        Your friendly AI assistant for questions, stories, and learning fun!
      </p>
      <Separator />
      <div className="flex-grow">
        <VoiceAssistant />
      </div>
    </div>
  );
}
