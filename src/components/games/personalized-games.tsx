"use client";

import { useState } from "react";
import {
  personalizedLearningPath,
  type PersonalizedLearningPathOutput,
} from "@/ai/flows/personalized-learning-path";
import { Button } from "../ui/button";
import { Wand2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Skeleton } from "../ui/skeleton";

export function PersonalizedGames() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PersonalizedLearningPathOutput | null>(
    null
  );

  const handleGeneratePath = async () => {
    setLoading(true);
    setResult(null);
    const path = await personalizedLearningPath({
      age: 8,
      interests: "puzzles, space, animals",
      currentSkills: "basic logic, good memory",
    });
    setResult(path);
    setLoading(false);
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card text-card-foreground p-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold font-headline">Your Personal Learning Path</h3>
          <p className="text-sm text-muted-foreground">
            Let our AI, Safey, suggest games tailored just for you!
          </p>
        </div>
        <Button onClick={handleGeneratePath} disabled={loading}>
          <Wand2 className="mr-2 h-4 w-4" />
          {loading ? "Generating..." : "Generate My Path"}
        </Button>
      </div>

      {loading && (
        <div className="space-y-2 pt-2">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      )}
      {result && (
        <Alert>
          <Wand2 className="h-4 w-4" />
          <AlertTitle>Here's a path for you!</AlertTitle>
          <AlertDescription>{result.learningPath}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
