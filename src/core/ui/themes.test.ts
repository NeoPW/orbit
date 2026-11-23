import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HUES, SLATE_LEVELS, SLATE_SLOTS } from "./colors.ts";
import { THEMES } from "./themes.ts";

const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8");

/** The `--name: value` pairs of the block with this selector. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  expect(start, `block ${selector}`).toBeGreaterThanOrEqual(0);
  const body = css.slice(start, css.indexOf("\n}", start));
  const vars: Record<string, string> = {};
  for (const match of body.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6});/g))
    vars[match[1] ?? ""] = match[2] ?? "";
  return vars;
}

function themeVars(id: string): Record<string, string> {
  return block(id === "slate" ? ":root" : `[data-theme='${id}']`);
}

/** The numeric `--hue-*` tokens of a theme block (lightness and chroma of the item colour levels). */
function levelVars(id: string): Record<string, number> {
  const selector = id === "slate" ? ":root" : `[data-theme='${id}']`;
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  const vars: Record<string, number> = {};
  for (const match of body.matchAll(/(--hue-[\w-]+):\s*([\d.]+);/g))
    vars[match[1] ?? ""] = Number(match[2]);
  return vars;
}

/** Linear sRGB of an OKLCH colour (channels outside 0–1 are out of gamut). */
function oklchToLinearRgb(l: number, c: number, hue: number): number[] {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const l3 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m3 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s3 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

/** The colour of a token; fails the test when it is missing. */
function hexOf(vars: Record<string, string>, name: string): string {
  const value = vars[name];
  if (value === undefined) throw new Error(`missing ${name}`);
  return value;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe("themes", () => {
  describe.each(THEMES)("$name", ({ id, ground, accent }) => {
    const vars = themeVars(id);

    it("defines every base token and eight project colours", () => {
      for (const name of [
        "--color-bg",
        "--color-sidebar",
        "--color-surface",
        "--color-surface-raised",
        "--color-border",
        "--color-text",
        "--color-text-muted",
        "--color-primary",
        "--color-on-primary",
        "--color-red",
        "--color-overdue-bg",
        "--color-amber",
        "--color-soon-bg",
        ...Array.from({ length: 8 }, (_, i) => `--pc${i}`),
      ]) {
        expect(vars[name], name).toBeDefined();
      }
    });

    it("has swatch colours that match the CSS", () => {
      expect(hexOf(vars, "--color-bg")).toBe(ground);
      expect(hexOf(vars, "--color-primary")).toBe(accent);
    });

    // Scenario "Contrast in every theme".
    it("has readable text on bg, surface and raised", () => {
      for (const surface of [
        "--color-bg",
        "--color-surface",
        "--color-surface-raised",
      ]) {
        for (const text of ["--color-text", "--color-text-muted"]) {
          expect(
            contrast(hexOf(vars, text), hexOf(vars, surface)),
            `${text} on ${surface}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it("has project colours of at least 3:1 on the surface", () => {
      for (let i = 0; i < 8; i++) {
        expect(
          contrast(hexOf(vars, `--pc${i}`), hexOf(vars, "--color-surface")),
          `--pc${i}`,
        ).toBeGreaterThanOrEqual(3);
      }
    });

    // Scenario "Contrast in every theme": every hue at both levels, inside sRGB so no browser clips it.
    it("has item colours in gamut and of at least 3:1 on its surfaces", () => {
      const levels = levelVars(id);
      for (const [l, c] of [
        [levels["--hue-l"], levels["--hue-c"]],
        [levels["--hue-deep-l"], levels["--hue-deep-c"]],
      ]) {
        expect(l, "level lightness").toBeDefined();
        expect(c, "level chroma").toBeDefined();
        for (const hue of HUES) {
          const rgb = oklchToLinearRgb(l ?? 0, c ?? 0, hue);
          for (const channel of rgb) {
            expect(channel, `hue ${hue} in gamut`).toBeGreaterThanOrEqual(-1e-4);
            expect(channel, `hue ${hue} in gamut`).toBeLessThanOrEqual(1 + 1e-4);
          }
          const lum = 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0);
          for (const surface of ["--color-bg", "--color-surface", "--color-surface-raised"]) {
            const ls = luminance(hexOf(vars, surface));
            expect((lum + 0.05) / (ls + 0.05), `hue ${hue} on ${surface}`).toBeGreaterThanOrEqual(3);
          }
        }
      }
    });

    it("has text on the accent and on the overdue and soon tints", () => {
      expect(
        contrast(
          hexOf(vars, "--color-on-primary"),
          hexOf(vars, "--color-primary"),
        ),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(hexOf(vars, "--color-red"), hexOf(vars, "--color-overdue-bg")),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(hexOf(vars, "--color-amber"), hexOf(vars, "--color-soon-bg")),
      ).toBeGreaterThanOrEqual(4.5);
    });
  });
});

// colors.ts measures distances with Slate's values; they must match the CSS.
describe("Slate distance constants", () => {
  it("match theme.css", () => {
    const levels = levelVars("slate");
    expect(SLATE_LEVELS.regular).toEqual({ l: levels["--hue-l"], c: levels["--hue-c"] });
    expect(SLATE_LEVELS.deep).toEqual({ l: levels["--hue-deep-l"], c: levels["--hue-deep-c"] });
    const vars = themeVars("slate");
    for (const [slot, hex] of Object.entries(SLATE_SLOTS)) expect(hexOf(vars, `--${slot}`)).toBe(hex);
  });
});
