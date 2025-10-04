import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ListChecks, Gamepad, Film, Globe } from "lucide-react";

const activities = [
  { icon: Gamepad, text: "Played 'Logic Maze' for 25 minutes." },
  { icon: Film, text: "Watched 'Journey to the Stars'." },
  { icon: Globe, text: "Visited 'kids-science.com'." },
  { icon: Gamepad, text: "Played 'Memory Match' for 15 minutes." },
  { icon: Film, text: "Watched 'The Friendly Dragon'." },
];

export function ActivityMonitorCard() {
  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="w-6 h-6" />
          Activity Monitor
        </CardTitle>
        <CardDescription>A log of recent activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {activities.map((activity, index) => (
            <li key={index} className="flex items-center gap-4">
              <div className="p-2 bg-secondary rounded-full">
                <activity.icon className="w-5 h-5 text-secondary-foreground" />
              </div>
              <span className="text-sm text-foreground">{activity.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
