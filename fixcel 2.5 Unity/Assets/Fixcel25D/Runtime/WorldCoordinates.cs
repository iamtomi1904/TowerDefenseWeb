using UnityEngine;

namespace Fixcel25D
{
    /// <summary>Web/Three is right-handed. Keep saves and gameplay in web coordinates; reflect Z only at the Unity render boundary.</summary>
    public static class WorldCoordinates
    {
        public static Vector3 ToUnity(Vector3 web) => new Vector3(web.x, web.y, -web.z);
        public static Vector3 ToWeb(Vector3 unity) => new Vector3(unity.x, unity.y, -unity.z);
    }
}
