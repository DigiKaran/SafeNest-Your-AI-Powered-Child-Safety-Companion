"use client";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Clock } from "lucide-react";

const data = [
  { name: "Mon", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Tue", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Wed", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Thu", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Fri", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Sat", total: Math.floor(Math.random() * 180) + 30 },
  { name: "Sun", total: Math.floor(Math.random() * 180) + 30 },
];

export function ScreenTimeCard() {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-6 h-6" />
          Screen Time
        </CardTitle>
        <CardDescription>
          Total minutes spent on the app this week.
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <XAxis
              dataKey="name"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}m`}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
