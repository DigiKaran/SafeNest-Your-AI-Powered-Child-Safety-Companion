import { Separator } from "@/components/ui/separator";
import { ContentCard } from "@/components/content/content-card";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const contentItems = PlaceHolderImages.filter(img => img.id.startsWith("content-"));

export default function ContentPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">
          Content & Learning Hub
        </h2>
      </div>
      <p className="text-muted-foreground">
        Explore a world of safe, fun, and educational videos and stories.
      </p>
      <Separator />

      <div>
        <h3 className="text-xl font-bold tracking-tight font-headline mb-4">Recommended Videos</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {contentItems.slice(0, 2).map((item) => (
                <ContentCard key={item.id} content={item} type="Video"/>
            ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-xl font-bold tracking-tight font-headline mb-4">Popular Stories</h3>
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {contentItems.slice(2, 4).map((item) => (
                <ContentCard key={item.id} content={item} type="Story"/>
            ))}
        </div>
      </div>
    </div>
  );
}
