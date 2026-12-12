using System;
using System.Collections.Generic;

namespace Fixcel25D.WorldGeneration
{
    // Keep the sampler arithmetic in double precision, as in the web source.
    public static class WorldMath
    {
        public static double Clamp(double v, double min = 0, double max = 1) => Math.Max(min, Math.Min(max, v));
        public static double Smooth(double a, double b, double v) { var t = Clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }
        public static double Hypot(double x, double z) => Math.Sqrt(x * x + z * z);
        public static double Lerp(double a, double b, double t) => a + (b - a) * t;
        public static int Round(double v) => (int)Math.Floor(v + .5); // JS Math.round, including negative half values.
        public static int HashText(string text) { unchecked { uint hash = 2166136261; foreach (char ch in text) hash = (hash ^ ch) * 16777619; return (int)hash; } }
        public static uint Hash32(int seed, int a, int b, int salt = 0)
        {
            unchecked
            {
                uint h = (uint)seed ^ ((uint)salt * 0x9e3779b1u);
                h = (h ^ (uint)a * 0x85ebca6bu) * 0xc2b2ae35u; h ^= h >> 15;
                h = (h ^ (uint)b * 0x27d4eb2fu) * 0x165667b1u; h ^= h >> 13;
                h *= 0x9e3779b1u; return h ^ (h >> 16);
            }
        }
    }

    // Nullable values are significant: null ramps/lakes are cached too.
    public sealed class WorldCache<TKey, TValue>
    {
        readonly int capacity;
        readonly Dictionary<TKey, LinkedListNode<KeyValuePair<TKey, TValue>>> index = new Dictionary<TKey, LinkedListNode<KeyValuePair<TKey, TValue>>>();
        readonly LinkedList<KeyValuePair<TKey, TValue>> order = new LinkedList<KeyValuePair<TKey, TValue>>();
        public WorldCache(int capacity) { this.capacity = capacity; }
        public bool TryGet(TKey key, out TValue value)
        {
            if (!index.TryGetValue(key, out var node)) { value = default; return false; }
            order.Remove(node); order.AddLast(node); value = node.Value.Value; return true;
        }
        public void Set(TKey key, TValue value)
        {
            if (index.TryGetValue(key, out var old)) { order.Remove(old); index.Remove(key); }
            index.Add(key, order.AddLast(new KeyValuePair<TKey, TValue>(key, value)));
            if (index.Count <= capacity) return;
            var first = order.First; index.Remove(first.Value.Key); order.RemoveFirst();
        }
    }

    [Serializable] public sealed class WorldPoint { public double x, z; public WorldPoint() { } public WorldPoint(double x, double z) { this.x = x; this.z = z; } }
    [Serializable] public sealed class Watercourse { public double distance, width; public string kind = "river"; public Watercourse() { } public Watercourse(double distance, double width, string kind = "river") { this.distance = distance; this.width = width; this.kind = kind; } }
    [Serializable] public sealed class WorldRamp { public int gx, gz; public string dir; public double baseY, topY; }
}
