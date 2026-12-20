"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useThemeContext } from "@/context/theme-data-provider";
import setGlobalColorTheme, { THEMES } from "@/lib/theme-colors";
import { useTheme } from "next-themes";

const availableThemeColors = Object.entries(THEMES).map(([key, value]) => ({
  name: key,
  light: {
    primary: value.light.primary,
    accent: value.light.accent,
    secondary: value.light.secondary,
    border: value.light.border,
  },
  dark: {
    primary: value.dark.primary,
    accent: value.dark.accent,
    secondary: value.dark.secondary,
    border: value.dark.border,
  },
}));

export function ThemeColorToggle() {
  const { themeColor, setThemeColor } = useThemeContext();
  const { resolvedTheme } = useTheme();
  const [hoveredTheme, setHoveredTheme] = useState<ThemeColors | null>(null);

  const paletteMode = resolvedTheme === "dark" ? "dark" : "light";

  const previewing = useRef(false);
  useEffect(() => {
    if (hoveredTheme) {
      previewing.current = true;
      setGlobalColorTheme(paletteMode, hoveredTheme);
    } else if (previewing.current) {
      previewing.current = false;
      setGlobalColorTheme(paletteMode, themeColor);
    }
  }, [hoveredTheme, paletteMode, themeColor]);

  const renderSwatches = (palette: Record<string, string>) => (
    <div className="grid grid-cols-4 gap-1">
      {Object.entries(palette).map(([key, value]) => (
        <span
          key={key}
          className="h-4 w-4 rounded-sm border"
          style={{ backgroundColor: value }}
        />
      ))}
    </div>
  );

  const selectItems = useMemo(
    () =>
      availableThemeColors.map(({ name, light, dark }) => {
        const palette = paletteMode === "light" ? light : dark;

        return (
          <SelectItem
            key={name}
            value={name}
            onMouseEnter={() => {
              setHoveredTheme(name as ThemeColors);
            }}
            onMouseLeave={() => {
              setHoveredTheme(null);
            }}
            onSelect={() => {
              // Clear hover state when clicked - setThemeColor will handle the permanent change
              setHoveredTheme(null);
            }}
          >
            <div className="flex items-center gap-3">
              {renderSwatches(palette)}
              <div className="text-sm font-medium">{name}</div>
            </div>
          </SelectItem>
        );
      }),
    [paletteMode]
  );

  return (
    <Select
      onOpenChange={(open) => { if (!open) setHoveredTheme(null); }}
      onValueChange={(value) => setThemeColor(value as ThemeColors)}
      value={themeColor}
    >
      <SelectTrigger aria-label="Color palette"
        className="ring-offset-transparent focus:ring-transparent"
      >
        {renderSwatches({
          primary: "var(--primary)",
          accent: "var(--accent)",
          secondary: "var(--secondary)",
          border: "var(--border)",
        })}
      </SelectTrigger>
      <SelectContent position="popper" align="end" sideOffset={4} className="border-muted">
        {selectItems}
      </SelectContent>
    </Select>
  );
}
