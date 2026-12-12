using System;
namespace Fixcel25D{public sealed class SourceWaystoneHold{
 string origin;double x,z;bool cancelled;public double Progress{get;private set;}
 public bool Tick(double dt,bool held,string nearby,double px,double pz,bool acting,bool allowed){if(!held){cancelled=false;Progress=0;return false;}if(cancelled||!allowed){cancelled=true;Progress=0;return false;}if(Progress==0){origin=nearby;x=px;z=pz;}if(origin!=nearby||WebMath.Hypot(px-x,pz-z)>.3||acting){cancelled=true;Progress=0;return false;}Progress+=dt;if(Progress<3)return false;cancelled=true;Progress=0;return true;}
}}
