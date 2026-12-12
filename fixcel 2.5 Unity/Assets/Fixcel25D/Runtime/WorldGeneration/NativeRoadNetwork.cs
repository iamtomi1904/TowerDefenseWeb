using System;
using System.Collections.Generic;
using static Fixcel25D.WorldGeneration.WorldMath;

namespace Fixcel25D.WorldGeneration
{
    /// <summary>Weighted A*, edge validation and five-cell path footprint from roads.ts.</summary>
    public sealed class NativeRoadNetwork
    {
        readonly NativeTerrainField field;
        readonly WorldCache<(int, int), HashSet<int>> regions = new WorldCache<(int, int), HashSet<int>>(24);
        readonly WorldCache<string, List<WorldPoint>> routes = new WorldCache<string, List<WorldPoint>>(128);
        readonly WorldCache<(int, int), double> samples = new WorldCache<(int, int), double>(200000);
        readonly WorldCache<(int, int), List<Edge>> graph = new WorldCache<(int, int), List<Edge>>(65536);
        int regionX = int.MinValue, regionZ = int.MinValue;
        HashSet<int> regionTiles;
        struct Edge { public int dx, dz; public double cost; }
        struct Entry { public int key; public double score; }
        static readonly (int, int)[] Directions = { (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1) };
        static readonly string[,] StoryRoads = { { "L01", "L03" }, { "L01", "L04" }, { "L04", "L05" }, { "L03", "L18" }, { "L18", "L06" }, { "L06", "L07" }, { "L01", "L09" }, { "L09", "L10" }, { "L10", "L11" }, { "L03", "L08" }, { "L08", "L19" }, { "L19", "L13" } };
        public NativeRoadNetwork(NativeTerrainField field) { this.field = field; }
        double Sample(int x, int z)
        {
            if (samples.TryGet((x, z), out var y)) return y;
            y = field.RoadHeight(x, z); samples.Set((x, z), y); return y;
        }
        List<Edge> EdgesAt(int x, int z)
        {
            if (graph.TryGet((x, z), out var saved)) return saved;
            int wx = x * 4 + 1, wz = z * 4 + 1; double initial = Sample(wx, wz), water = field.Settings.waterLevel;
            var result = new List<Edge>();
            if (initial >= water - 1 && !double.IsNaN(initial) && !double.IsInfinity(initial)) foreach (var dir in Directions)
            {
                int dx = dir.Item1, dz = dir.Item2; double end = Sample(wx + dx * 4, wz + dz * 4);
                if (double.IsNaN(end) || double.IsInfinity(end) || end < water - 1) continue;
                bool valid = true; double previous = initial;
                for (int i = 1; i <= 2; i++)
                {
                    double h = i == 2 ? end : Sample(wx + dx * 2, wz + dz * 2);
                    if (double.IsNaN(h) || double.IsInfinity(h) || h < water - 1 || Math.Abs(h - previous) > .86) { valid = false; break; }
                    if (dx != 0 && dz != 0)
                    {
                        double a = Sample(wx + dx * i * 2, wz + dz * (i - 1) * 2), b = Sample(wx + dx * (i - 1) * 2, wz + dz * i * 2);
                        if (a < water - 1 || b < water - 1 || Math.Abs(a - previous) > .86 || Math.Abs(b - previous) > .86) { valid = false; break; }
                    }
                    previous = h;
                }
                if (valid) result.Add(new Edge { dx = dx, dz = dz, cost = (dx != 0 && dz != 0 ? Math.Sqrt(2) : 1) * (1 + (end < water ? .8 : 0)) + Math.Abs(end - initial) * .15 });
            }
            graph.Set((x, z), result); return result;
        }
        public List<WorldPoint> FindRoad(WorldPoint from, WorldPoint to, int maxNodes = 4000)
        {
            int sx = Round((from.x - 1) / 4), sz = Round((from.z - 1) / 4), tx = Round((to.x - 1) / 4), tz = Round((to.z - 1) / 4);
            if (Sample(sx * 4 + 1, sz * 4 + 1) < field.Settings.waterLevel - 1 || Sample(tx * 4 + 1, tz * 4 + 1) < field.Settings.waterLevel - 1) return null;
            int minX = Math.Min(sx, tx) - 64, minZ = Math.Min(sz, tz) - 64, width = Math.Abs(tx - sx) + 129, height = Math.Abs(tz - sz) + 129;
            var best = new double[width * height]; var parent = new int[best.Length]; var state = new byte[best.Length]; var heap = new List<Entry>();
            int Key(int x, int z) => (z - minZ) * width + x - minX;
            double Heuristic(int x, int z) { int a = Math.Abs(tx - x), b = Math.Abs(tz - z); return Math.Max(a, b) + .41421356237 * Math.Min(a, b); }
            void Push(int key, double score)
            {
                var entry = new Entry { key = key, score = score }; heap.Add(entry); int i = heap.Count - 1;
                while (i > 0) { int p = (i - 1) >> 1; if (heap[p].score <= entry.score) break; heap[i] = heap[p]; i = p; } heap[i] = entry;
            }
            int Pop()
            {
                var root = heap[0]; var last = heap[heap.Count - 1]; heap.RemoveAt(heap.Count - 1);
                if (heap.Count > 0)
                {
                    int i = 0; while (i * 2 + 1 < heap.Count)
                    {
                        int c = i * 2 + 1; if (c + 1 < heap.Count && heap[c + 1].score < heap[c].score) c++;
                        if (heap[c].score >= last.score) break; heap[i] = heap[c]; i = c;
                    }
                    heap[i] = last;
                }
                return root.key;
            }
            int start = Key(sx, sz), goal = Key(tx, tz), visited = 0; state[start] = 1; best[start] = 0; parent[start] = -1; Push(start, Heuristic(sx, sz));
            while (heap.Count > 0 && visited < maxNodes)
            {
                int k = Pop(); if (state[k] == 2) continue; state[k] = 2; visited++;
                int x = k % width + minX, z = k / width + minZ;
                if (k == goal)
                {
                    var path = new List<WorldPoint>(); for (int i = k; i >= 0; i = parent[i]) path.Add(new WorldPoint((i % width + minX) * 4 + 1, (i / width + minZ) * 4 + 1)); path.Reverse(); return path;
                }
                foreach (var e in EdgesAt(x, z))
                {
                    int nx = x + e.dx, nz = z + e.dz; if (nx < minX || nz < minZ || nx >= minX + width || nz >= minZ + height) continue;
                    int next = Key(nx, nz); if (state[next] == 2) continue; double cost = best[k] + e.cost;
                    if (state[next] == 1 && cost >= best[next]) continue; state[next] = 1; best[next] = cost; parent[next] = k; Push(next, cost + Heuristic(nx, nz) * 1.65);
                }
            }
            return null;
        }
        WorldPoint StoryPoint(string code)
        {
            if (code == "L08") return new WorldPoint(-172, 80);
            if (code == "L11") return new WorldPoint(345, -219);
            var s = Array.Find(field.Definition.sites, site => site.code == code); return new WorldPoint(s.x, s.z);
        }
        HashSet<int> Region(int rx, int rz)
        {
            if (regions.TryGet((rx, rz), out var saved)) return saved;
            var paths = new List<List<WorldPoint>>(); var pairs = new HashSet<string>(); var eligibility = new Dictionary<string, bool>();
            bool Eligible(TownAnchor t) { if (eligibility.TryGetValue(t.id, out var cached)) return cached; return eligibility[t.id] = field.TownEligible(t); }
            bool Overlaps(double ax, double az, double bx, double bz) => !(Math.Max(ax, bx) < rx * 512 - 80 || Math.Min(ax, bx) > rx * 512 + 592 || Math.Max(az, bz) < rz * 512 - 80 || Math.Min(az, bz) > rz * 512 + 592);
            foreach (var a in field.Towns.Around(rx * 512, rz * 512))
            {
                if (!Eligible(a)) continue; var others = new List<TownAnchor>();
                foreach (var b in field.Towns.Around(a.x, a.z)) if (b.id != a.id && Hypot(a.x - b.x, a.z - b.z) <= 700 && Eligible(b)) others.Add(b);
                others.Sort((b, c) => { int d = Hypot(a.x - b.x, a.z - b.z).CompareTo(Hypot(a.x - c.x, a.z - c.z)); return d != 0 ? d : string.CompareOrdinal(b.id, c.id); });
                foreach (var b in others)
                {
                    if (!Overlaps(a.x, a.z, b.x, b.z)) continue;
                    var start = string.CompareOrdinal(a.id, b.id) <= 0 ? a : b; var end = ReferenceEquals(start, a) ? b : a; string id = start.id + ":" + end.id;
                    if (!pairs.Add(id)) continue;
                    if (!routes.TryGet(id, out var path)) { path = FindRoad(new WorldPoint(start.x, start.z), new WorldPoint(end.x, end.z)); routes.Set(id, path); }
                    if (path != null) paths.Add(path);
                }
            }
            if (field.ChapterOne) for (int i = 0; i < StoryRoads.GetLength(0); i++)
            {
                var start = StoryPoint(StoryRoads[i, 0]); var end = StoryPoint(StoryRoads[i, 1]); if (!Overlaps(start.x, start.z, end.x, end.z)) continue;
                string id = "story:" + StoryRoads[i, 0] + ":" + StoryRoads[i, 1];
                if (!routes.TryGet(id, out var path)) { path = FindRoad(start, end); routes.Set(id, path); } if (path != null) paths.Add(path);
            }
            int minX = rx * 512 - 8, minZ = rz * 512 - 8, maxX = minX + 528, maxZ = minZ + 528; var tiles = new HashSet<int>();
            foreach (var path in paths) for (int i = 1; i < path.Count; i++)
            {
                var a = path[i - 1]; var b = path[i]; int n = Math.Max(1, (int)Math.Ceiling(Hypot(b.x - a.x, b.z - a.z) / 2));
                for (int j = 0; j <= n; j++)
                {
                    double px = a.x + (b.x - a.x) * j / n, pz = a.z + (b.z - a.z) * j / n;
                    if (px < minX || px > maxX || pz < minZ || pz > maxZ) continue;
                    foreach (var d in new[] { (0, 0), (1, 0), (-1, 0), (0, 1), (0, -1) })
                    {
                        int gx = (int)Math.Floor(px / 2) + d.Item1, gz = (int)Math.Floor(pz / 2) + d.Item2, k = (gz - rz * 256) * 512 + gx - rx * 256;
                        if (!tiles.Contains(k) && Sample(gx * 2 + 1, gz * 2 + 1) >= field.Settings.waterLevel - 1) tiles.Add(k);
                    }
                }
            }
            regions.Set((rx, rz), tiles); return tiles;
        }
        public bool At(double x, double z)
        {
            if (Hypot(x, z) < 60) return false;
            int rx = (int)Math.Floor(x / 512), rz = (int)Math.Floor(z / 512);
            if (regionX != rx || regionZ != rz) { regionTiles = Region(rx, rz); regionX = rx; regionZ = rz; }
            return regionTiles.Contains(((int)Math.Floor(z / 2) - rz * 256) * 512 + (int)Math.Floor(x / 2) - rx * 256);
        }
    }
}
