import * as React from "react";
import Link from "next/link";

import { siteConfig } from "@/lib/config";
import { Icons } from "./icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function GitHubLink() {
  return (
    <Button asChild size="sm" variant="ghost" className="h-8 shadow-none">
      <Link href={siteConfig.links.github} target="_blank" rel="noreferrer">
        <Icons.gitHub aria-hidden="true" />
        <span className="sr-only">GitHub repository</span>
        <React.Suspense fallback={<Skeleton className="h-4 w-[42px]" />}>
          <StarsCount />
        </React.Suspense>
      </Link>
    </Button>
  );
}

async function loadStars() {
  try {
    const data = await fetch(siteConfig.links.github_api || "", {
      next: { revalidate: 60 * 60 }, // 1 hour
    });
    const json = await data.json();

    return data.ok && typeof json.stargazers_count === "number"
      ? Intl.NumberFormat("en", { notation: "compact" }).format(json.stargazers_count)
      : null;
  } catch {
    return null;
  }
}

export async function StarsCount() {
  const count = await loadStars();
  return count && <span className="text-muted-foreground w-fit text-xs tabular-nums">{count}</span>;
}
