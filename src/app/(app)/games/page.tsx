import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GameCard } from "@/components/games/game-card";
import { PersonalizedGames } from "@/components/games/personalized-games";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";

const games = PlaceHolderImages.filter(img => img.id.startsWith("game-"));

export default function GamesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Mind Games
        </h2>
      </div>
      <p className="text-muted-foreground">
        Fun and educational games to boost your child's skills.
      </p>

      <PersonalizedGames />
      <Separator />

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Ages</TabsTrigger>
          <TabsTrigger value="3-6">Ages 3-6</TabsTrigger>
          <TabsTrigger value="7-12">Ages 7-12</TabsTrigger>
          <TabsTrigger value="13+">Ages 13+</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="3-6" className="space-y-4">
           <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[games[0], games[1]].map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="7-12" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="13+" className="space-y-4">
           <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
             {[games[2], games[3]].map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
