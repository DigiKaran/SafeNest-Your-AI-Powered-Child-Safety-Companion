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

interface GameCardProps {
  game: ImagePlaceholder;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="p-0">
        <div className="relative aspect-video">
          <Image
            src={game.imageUrl}
            alt={game.description}
            fill
            className="object-cover rounded-t-lg"
            data-ai-hint={game.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 space-y-2">
        <CardTitle className="text-lg">{game.description}</CardTitle>
        <CardDescription>
          A fun game to challenge your mind and boost your skills.
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full" variant="secondary">Play Now</Button>
      </CardFooter>
    </Card>
  );
}
