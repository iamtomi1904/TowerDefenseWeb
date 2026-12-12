namespace Fixcel25D {
 public partial class PixelGame {
  // Restore the current world's presentation without advancing its simulation.
  // Used after room/cave exit and review teleport so lunar/weather state agrees.
  void RestoreOutdoorPresentation(){
   World.Refresh(Position,true);World.Follow(Position);
   World.WeatherView.UpdateView(0,Position,State.weather);
   World.Sky.UpdateSky(State.hour,0,World.WeatherView.CloudBlend,State.weather);
   World.Forest.UpdateLighting(State.hour,Position);
   World.Exact.UpdateEffects(State.hour,0,State.day,clock.Elapsed);
   World.SilverLake.UpdateView(0,Position,State.hour);
   World.MoonPetals.UpdateView(0,Position,State.hour);
   World.Stags.Tick(0,Position,State.day,State.hour,TestMode);
   fallsAccessView?.Present(World.Exact.RealmArtTime);meadowSwarm?.Present(World.Exact.RealmArtTime);fireflyView?.Present(World.Exact.RealmArtTime);pointClueView?.Present();damView?.Present();wolfMouth?.Present();floatingView?.Present(World.Exact.RealmArtTime);gardenEffects?.Present(World.Exact.RealmArtTime);gardenMythic?.Present(World.Exact.RealmArtTime);Loot.UpdateView(0,Position);oldBridgeView?.Present();motherTreeView?.Present();motherParticles?.Present(World.Exact.RealmArtTime);carriedEmberView?.Present();towerPuzzleView?.Present(0);moonGateView?.Present(World.Exact.RealmArtTime);
  }
 }
}









