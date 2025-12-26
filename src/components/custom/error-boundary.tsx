"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

interface ErrorFallbackProps {
  error: {
    message: string;
    stack: string;
  };
  resetErrorBoundary: (args: any) => void;
}

export default function ErrorFallback({
  error,
  resetErrorBoundary,
}: ErrorFallbackProps) {
  const handleHome = () => {
    window.location.reload();
  };

  return (
    <div className="h-[100vh] w-full flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="flex flex-col items-center pt-6">
          <AlertCircle className="w-12 h-12 text-destructive mb-2" />
          <h2 className="text-2xl font-semibold text-foreground">
            Something went wrong
          </h2>
        </CardHeader>

        <CardContent className="text-center">
          <p className="text-muted-foreground">
            {error?.message || "Unknown error occurred"}
          </p>
        </CardContent>

        <CardFooter className="flex justify-center gap-4">
          <Button variant="outline" onClick={handleHome}>
            Return to Home
          </Button>
          <Button variant="outline" onClick={resetErrorBoundary}>
            Try Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
