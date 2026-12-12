using System;
using System.IO;
using UnityEngine;

namespace Fixcel25D.Editor
{
    public static class MapMaterialReview
    {
        public static void Run()
        {
            RuntimeSmoke.Run();
            var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();
            Capture(game,2.4f,2.4f,11,"origin");
            Capture(game,-80,0,20,"village");
            Capture(game,365,-218,27,"falls");
            Debug.Log("FIXCEL_MAP_MATERIAL_REVIEW_CAPTURED origin village falls");
        }
        static void Capture(PixelGame game,float x,float z,float zoom,string name)
        {
            game.State.hour=12;game.TeleportTo(x,z);game.World.Camera.orthographicSize=zoom;game.World.Refresh(game.Position,true);game.World.Follow(game.Position);game.World.Camera.orthographicSize=zoom;
            if(SystemInfo.graphicsDeviceType==UnityEngine.Rendering.GraphicsDeviceType.Null)throw new Exception("Map review requires graphics");
            var target=new RenderTexture(1280,720,24);var camera=game.World.Camera;var oldTarget=camera.targetTexture;var active=RenderTexture.active;
            Texture2D image=null;
            try
            {
                camera.targetTexture=target;camera.Render();RenderTexture.active=target;
                image=new Texture2D(1280,720,TextureFormat.RGB24,false);image.ReadPixels(new Rect(0,0,1280,720),0,0);image.Apply();
                Directory.CreateDirectory("Docs/Previews/MapParity");File.WriteAllBytes("Docs/Previews/MapParity/"+name+"-material.png",image.EncodeToPNG());
            }
            finally
            {
                camera.targetTexture=oldTarget;RenderTexture.active=active;target.Release();UnityEngine.Object.DestroyImmediate(target);if(image)UnityEngine.Object.DestroyImmediate(image);
            }
        }
    }
}
