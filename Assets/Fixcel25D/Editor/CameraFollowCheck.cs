using System;
using System.IO;
using UnityEngine;

namespace Fixcel25D.Editor
{
    [Serializable] sealed class CameraPointReference { public Vector3 world, viewport; }
    [Serializable] sealed class CameraFrameReference { public float dt; public Vector3 focus, eye; public CameraPointReference[] points; }
    [Serializable] sealed class CameraFollowCase { public int width, height; public Vector3 start; public CameraFrameReference[] frames; }
    [Serializable] sealed class CameraFollowReferences { public CameraFollowCase[] cases; }
    public static class CameraFollowCheck
    {
        public static void Run()
        {
            var references=JsonUtility.FromJson<CameraFollowReferences>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/camera-follow.json"));
            var go=new GameObject("Source camera comparison");
            var camera=go.AddComponent<Camera>();camera.orthographic=true;camera.orthographicSize=11;
            int frames=0,projections=0;float maxEye=0,maxProjection=0;
            try
            {
                foreach(var sample in references.cases)
                {
                    camera.aspect=(float)sample.width/sample.height;
                    var follow=new SourceCameraFollow();follow.Reset(sample.start);
                    foreach(var frame in sample.frames)
                    {
                        follow.Advance(frame.focus,frame.dt);
                        float error=Vector3.Distance(follow.Eye,frame.eye);maxEye=Mathf.Max(maxEye,error);
                        if(error>.0003f)throw new Exception("Source camera movement mismatch: "+error);
                        camera.transform.position=WorldCoordinates.ToUnity(follow.Eye);
                        camera.transform.LookAt(WorldCoordinates.ToUnity(follow.Target));
                        foreach(var point in frame.points)
                        {
                            var actual=camera.WorldToViewportPoint(WorldCoordinates.ToUnity(point.world));
                            float difference=Vector2.Distance(new Vector2(actual.x,actual.y),new Vector2(point.viewport.x,point.viewport.y));
                            maxProjection=Mathf.Max(maxProjection,difference);
                            if(difference>.00003f)throw new Exception("Web/Unity camera orientation or projection mismatch: "+difference);
                            projections++;
                        }
                        frames++;
                    }
                }
            }
            finally { UnityEngine.Object.DestroyImmediate(go); }
            RuntimeSmoke.Run();
            var game=UnityEngine.Object.FindAnyObjectByType<PixelGame>();var live=references.cases[0];
            game.World.Camera.aspect=(float)live.width/live.height;game.World.Camera.orthographicSize=11;game.World.Follow(live.start);
            foreach(var frame in live.frames)
            {
                game.World.Follow(frame.focus,frame.dt);
                if(Vector3.Distance(WorldCoordinates.ToWeb(game.World.Camera.transform.position),frame.eye)>.0003f)throw new Exception("PixelWorld did not use source camera tracking");
            }
            File.WriteAllText("Docs/camera-follow-result.json",JsonUtility.ToJson(new Report{frames=frames,projections=projections,liveFrames=live.frames.Length,maxEyeError=maxEye,maxViewportError=maxProjection,scope="Actual web camera.ts moving fixed-camera projection; does not certify whole map visual parity"},true));
            Debug.Log("FIXCEL_CAMERA_FOLLOW_PASSED frames="+frames+" projections="+projections+" live="+live.frames.Length);
        }
        [Serializable] sealed class Report { public int frames, projections, liveFrames; public float maxEyeError,maxViewportError; public string scope; }
    }
}
