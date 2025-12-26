import { siteConfig } from "@/lib/config";
import { Heart } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 py-3">
      <p className="text-center text-sm text-muted-foreground">
        © {currentYear} PrettyJSON. Built with{" "}
        <Heart className="inline-block h-3 w-3 fill-red-500 text-red-500" /> by{" "}
        <a
          href={siteConfig.authorGithubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline underline-offset-4 hover:text-foreground transition-colors"
        >
          {siteConfig.author}
        </a>
      </p>
    </footer>
  );
}
