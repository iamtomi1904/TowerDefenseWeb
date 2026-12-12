using System;
using UnityEngine;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    // THREE.Color stores hex inputs in linear space, but getHSL/offsetHSL operate in sRGB and setHSL converts back.
    public sealed class TerrainColors
    {
        readonly NativeTerrainField field;
        readonly Color grassLow, grassHigh, sand, deep, bed, cliff, humus, shore, wet, rock, snow, dry, bog;
        public TerrainColors(NativeTerrainField field)
        {
            this.field = field; var palette = field.Settings.palette;
            grassLow = Hex(palette.grassLow); grassHigh = Hex(palette.grassHigh); cliff = Hex(palette.cliffRock);
            sand = Hex("#e4d18c"); deep = Hex("#467f99"); bed = Hex("#91bcc9");
            humus = Hex("#baa172"); shore = Hex("#dfc781"); wet = Hex("#9c9072"); rock = Hex("#9b9c8c");
            snow = Hex("#dfe9ee"); dry = Hex("#bfa56a"); bog = Hex("#7e9272");
        }
        static Color Hex(string s) { ColorUtility.TryParseHtmlString(s, out var c); return c.linear; }
        static Color Mix(Color a, Color b, double weight) => Color.LerpUnclamped(a, b, (float)weight);
        static double Underwater(double depth) => 1 - Math.Exp(-Math.Max(0, depth) * .55);
        static Color OffsetLightness(Color c, double delta)
        {
            // Match THREE.Color.offsetHSL: calculate HSL on display-space RGB, then store the result in linear RGB.
            var srgb = c.gamma;
            double r = srgb.r, g = srgb.g, b = srgb.b, max = Math.Max(r, Math.Max(g, b)), min = Math.Min(r, Math.Min(g, b)), hue = 0, saturation = 0, lightness = (min + max) / 2;
            if (min != max)
            {
                double d = max - min; saturation = lightness <= .5 ? d / (max + min) : d / (2 - max - min);
                if (max == r) hue = (g - b) / d + (g < b ? 6 : 0); else if (max == g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4; hue /= 6;
            }
            lightness = Clamp(lightness + delta); saturation = Clamp(saturation);
            if (saturation == 0) return new Color((float)lightness, (float)lightness, (float)lightness, 1).linear;
            double p = lightness <= .5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation, q = 2 * lightness - p;
            double Channel(double t) { if (t < 0) t++; if (t > 1) t--; if (t < 1d / 6) return q + (p - q) * 6 * t; if (t < .5) return p; if (t < 2d / 3) return q + (p - q) * 6 * (2d / 3 - t); return q; }
            return new Color((float)Channel(hue + 1d / 3), (float)Channel(hue), (float)Channel(hue - 1d / 3), 1).linear;
        }
        public Color Top(double x, double z, double y, int ownLevel)
        {
            if (y < field.Settings.waterLevel - .1) return Mix(bed, deep, Underwater(field.Settings.waterLevel - y));
            var mask = field.Surface(x, z, y); var biome = field.Biome(x, z, y);
            var c = Mix(grassLow, grassHigh, Smooth(1, 8, y));
            c = c * (float)biome.blend["temperate"] + snow * (float)biome.blend["taiga"] + dry * (float)biome.blend["dry"] + bog * (float)biome.blend["wetland"] + rock * (float)biome.blend["highland"] + sand * (float)biome.blend["coast"];
            c = Mix(c, humus, Smooth(.35, .75, mask.humus) * .95 * (1 - biome.blend["taiga"]));
            c = Mix(c, shore, mask.shore * .94); c = Mix(c, wet, mask.wet * .22); c = Mix(c, rock, mask.rock); c = OffsetLightness(c, mask.variation);
            int vx = Round(x / field.Settings.tileSize), vz = Round(z / field.Settings.tileSize), occlusion = 0;
            for (int dx = -1; dx <= 0; dx++) for (int dz = -1; dz <= 0; dz++) if (field.Level(vx + dx, vz + dz) > ownLevel) occlusion++;
            c *= 1 - occlusion * .075f; c.a = 1; return c;
        }
        public Color Side(double y, double lower, bool top)
        {
            var c = Mix(lower < field.Settings.waterLevel ? bed : cliff, humus, top ? .30 : .04) * (top ? .97f : .72f);
            if (y < field.Settings.waterLevel) c = Mix(c, deep, Underwater(field.Settings.waterLevel - y) * .65); c.a = 1; return c;
        }
    }
}
