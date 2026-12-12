using System;using System.IO;using UnityEngine;
namespace Fixcel25D.Editor {
 public static class NavigationCheck {
  [Serializable] class Fixture{public Case[] cases;}[Serializable] class Case{public int scenario,maxNodes;public bool hasRoute;public NavPoint from,to;public NavPoint[] route;}
  public static void Run(){var fixture=JsonUtility.FromJson<Fixture>(File.ReadAllText("Assets/Fixcel25D/Editor/Fixtures/navigation.json"));int vertices=0;foreach(var c in fixture.cases){int s=c.scenario;var world=new NavWorld{waterLevel=0,heightAt=(x,z)=>s==3?Math.Floor(x/3)*1.2:s==4?(x>3?4:0):0,blocked=(x,z,r)=>s==1?Math.Abs(x-3)<.4&&Math.Abs(z)<4:s==2?Math.Abs(x)<.7&&Math.Abs(z-1)<.7:false,preferred=s==5?(Func<double,double,bool>)((x,z)=>Math.Abs(z)<.5||Math.Abs(x-8)<.5):null};var actual=SourceNavigation.FindRoute(c.from,c.to,world,.3,c.maxNodes);if((actual!=null)!=c.hasRoute)throw new Exception("Route reachability differs scenario "+s);if(actual==null)continue;if(actual.Count!=c.route.Length)throw new Exception("Route length differs "+s);for(int i=0;i<actual.Count;i++){if(actual[i].x!=c.route[i].x||actual[i].z!=c.route[i].z)throw new Exception("Route waypoint differs "+s);vertices++;}}
   File.WriteAllText("Docs/navigation-result.json","{\"cases\":"+fixture.cases.Length+",\"waypoints\":"+vertices+"}");Debug.Log("FIXCEL_NAVIGATION_PASSED cases="+fixture.cases.Length+" waypoints="+vertices);
  }
 }
}
