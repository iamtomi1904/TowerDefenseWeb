using UnityEngine;

namespace Fixcel25D
{
    // camera.ts WorldCameraController.update, fixed isometric mode.
    // All state stays in web coordinates until PixelWorld presents the camera.
    public sealed class SourceCameraFollow
    {
        public Vector3 Target { get; private set; }
        public Vector3 Eye { get; private set; }
        Vector3 previous, lead;
        bool initialized;
        float impactRemaining, impactStrength, impactAge;

        public void Reset(Vector3 focus)
        {
            previous = focus;
            lead = Vector3.zero;
            Target = focus + Vector3.up * 1.2f;
            Eye = Target + PixelWorld.CameraOffset;
            impactRemaining = impactStrength = impactAge = 0;
            initialized = true;
        }

        public void TriggerImpact(float strength = .08f)
        {
            impactRemaining = .16f;
            impactStrength = Mathf.Min(.12f, Mathf.Max(impactStrength, strength));
            impactAge = 0;
        }

        public Vector2 AdvanceImpact(float dt)
        {
            dt = Mathf.Max(0, dt);
            impactAge += dt;
            impactRemaining = Mathf.Max(0, impactRemaining - dt);
            if (impactRemaining <= 0)
            {
                impactStrength = 0;
                return Vector2.zero;
            }
            float amplitude = impactStrength * Mathf.Pow(impactRemaining / .16f, 2);
            return new Vector2(Mathf.Sin(impactAge * 155) * amplitude,
                Mathf.Cos(impactAge * 123) * amplitude * .55f);
        }

        public void Advance(Vector3 focus, float dt)
        {
            if (!initialized || dt <= 0) { Reset(focus); return; }
            var velocity = focus - previous;
            if (velocity.magnitude > 5) velocity = Vector3.zero;
            else velocity = Vector3.ClampMagnitude(velocity * (.18f / Mathf.Max(.001f, dt)), 1.6f);
            velocity.y = 0;
            lead = Vector3.Lerp(lead, velocity, Mathf.Min(1, dt * 5));
            previous = focus;
            Target = Vector3.Lerp(Target, focus + Vector3.up * 1.2f + lead, Mathf.Min(1, dt * 11));
            Eye = Vector3.Lerp(Eye, Target + PixelWorld.CameraOffset, Mathf.Min(1, dt * 14));
        }
    }
}
