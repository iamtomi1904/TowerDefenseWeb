using System;
namespace Fixcel25D{
 public sealed class SiteRule{public double sector,chance,deadZone,minOrigin;public int tries,salt;}
 public sealed class SampledSite{public double x,z;public uint seed;}
 public static class SourceSiteSampler{
  public static readonly SiteRule Waystone=new SiteRule{sector=256,chance=.6,deadZone=.25,tries=8,minOrigin=120,salt=5};public static readonly SiteRule Well=new SiteRule{sector=192,chance=.5,deadZone=.2,tries=6,minOrigin=60,salt=6};
  public static SampledSite Sample(int seed,int a,int b,SiteRule rule,Func<SampledSite,bool> accept){uint sectorSeed=WorldGeneration.WorldMath.Hash32(seed,a,b,rule.salt);var rng=new ForestRandom(unchecked((int)sectorSeed));if(rng.Next()>rule.chance)return null;for(int i=0;i<rule.tries;i++){double x=Math.Floor((a+rule.deadZone+rng.Next()*(1-2*rule.deadZone))*rule.sector/2+.5)*2,z=Math.Floor((b+rule.deadZone+rng.Next()*(1-2*rule.deadZone))*rule.sector/2+.5)*2;var site=new SampledSite{x=x,z=z,seed=sectorSeed};if(WebMath.Hypot(x,z)>=rule.minOrigin&&accept(site))return site;}return null;}
 }
}
