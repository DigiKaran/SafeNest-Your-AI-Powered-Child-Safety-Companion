"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import type { ImagePlaceholder } from "@/lib/placeholder-images";
import { Badge } from "../ui/badge";
import { ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ContentCardProps {
  content: ImagePlaceholder;
  type: "Video" | "Story";
}

export function ContentCard({ content, type }: ContentCardProps) {
  const { toast } = useToast();

  const handleWatchClick = () => {
    toast({
      title: "Coming Soon!",
      description: `This ${type.toLowerCase()} is not yet available.`,
    });
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="p-0">
        <div className="relative aspect-video">
          <Image
            src={content.imageUrl}
            alt={content.description}
            fill
            className="object-cover rounded-t-lg"
            data-ai-hint={content.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 space-y-2">
         <div className="flex justify-between items-start">
             <div>
                <CardTitle className="text-lg">{content.description}</CardTitle>
                <CardDescription>A fun {type.toLowerCase()} for learning.</CardDescription>
             </div>
             <Badge variant="secondary" className="whitespace-nowrap">{type}</Badge>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <Button className="w-2/3" variant="secondary" onClick={handleWatchClick}>Watch Now</Button>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-green-500"/>
            <span>AI Moderated</span>
        </div>
      </CardFooter>
    </Card>
  );
}
