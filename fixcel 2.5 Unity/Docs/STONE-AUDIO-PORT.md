# Vòng Ấn stone tones

NativeStoneAudio is owned by the current World, disposes its clips when the world is replaced, and follows source AdventureAudio.stoneNote/tone: triangle oscillator, 110 Hz observation hum or seven 130.81–246.94 Hz notes, 0.12 initial gain, 0.85-second exponential pitch/gain ramps to 40% pitch and 0.0001 gain, with source default master volume 0.55. PCM uses the analytic phase integral of the exponential ramp; browser oscillator band-limiting is not claimed to be bit-identical.

Sound starts disabled, as in the web audio controller. The Vòng Ấn panel offers “Âm thanh đá”. This native app preference survives changing worlds in the same PixelGame instance and is separate from world-save progress. Enabled daytime observations play the hum only on opening the interaction (06:00 inclusive to 18:00 exclusive). Only a successful cursor advance plays the corresponding note; rejected, wrong, waiting, solved or muted strikes do not dispatch a success cue. The final successful strike plays note seven. No audio cue is used as a substitute for gameplay state.

The native world camera now owns an AudioListener, which was missing from the scene bootstrap. The stone AudioSource is non-spatial; stopping/disposal occurs before releasing cached clips.

Tools/export-stone-audio.mjs records actual source oscillator/gain automation and the disabled gate. Editor StoneAudioCheck checks ten source cue captures, eight cached clips, PCM bounds/extent, master gain, daytime boundary, correct/wrong/rejected/muted/final strikes, world-owned disposal and single-listener lifecycle. See unity-stone-audio.log and Docs/stone-audio-result.json for observed run status. Sound-device playback and manual listening remain unverified. This does not port the full ambience/music/combat mix or consolidate all existing native audio settings.

Observed final run: Unity returned 0 with STONE_AUDIO_PASSED sourceAutomations=10, including listener presence and single-listener world replacement. Old camera listeners are disabled before deferred world destruction in play mode. Audio hardware/listening acceptance remains false.
