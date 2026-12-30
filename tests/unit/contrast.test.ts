import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/tokens.css", "utf8");
const tokens = new Map(
  [...css.matchAll(/--([a-z-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/g)].map(
    (match) => [match[1], { light: match[2] as string, dark: match[3] as string }],
  ),
);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

const textPairs = [
  ["text", "bg"],
  ["text", "surface"],
  ["text", "surface-muted"],
  ["text-muted", "bg"],
  ["text-muted", "surface"],
  ["text-muted", "surface-muted"],
  ["on-primary", "primary"],
  ["on-accent", "accent"],
  ["accent-text", "bg"],
  ["accent-text", "surface"],
] as const;

describe.each(["light", "dark"] as const)("contraste no tema %s", (theme) => {
  const color = (name: string) => {
    const token = tokens.get(name);
    if (!token) throw new Error(`Token ausente: ${name}`);
    return token[theme];
  };

  it.each(textPairs)("%s sobre %s atinge 4,5:1", (foreground, background) => {
    expect(ratio(color(foreground), color(background))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["bg", "surface"])("o contorno de foco atinge 3:1 sobre %s", (background) => {
    expect(ratio(color("focus"), color(background))).toBeGreaterThanOrEqual(3);
  });
});
