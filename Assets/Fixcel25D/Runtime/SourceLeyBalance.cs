using System;
namespace Fixcel25D {
 [Serializable]public sealed class LeyBalanceSave{public double value=50;public int day=1,offeringDay,offerings;}
 public sealed class SourceLeyBalance{
  public double Value{get;private set;}=50;public int Day{get;private set;}=1;public int OfferingDay{get;private set;}public int Offerings{get;private set;}
  public void Change(double amount){if(!double.IsNaN(amount)&&!double.IsInfinity(amount))Value=Math.Max(0,Math.Min(100,Value+amount));}
  public void AdvanceDays(int day,int woodcutters,int miners,int farmers,int blackSap){if(day<0||day<=Day)return;int days=day-Day;Day=day;Change((double)days*(farmers-woodcutters-miners-(blackSap>10?1:0)));}
  public bool Offer(int day,Func<bool> pay){if(OfferingDay!=day){OfferingDay=day;Offerings=0;}if(Offerings>=3||!pay())return false;Offerings++;Change(2);return true;}
  public LeyBalanceSave Snapshot()=>new LeyBalanceSave{value=Value,day=Day,offeringDay=OfferingDay,offerings=Offerings};
  public void Restore(LeyBalanceSave save){Value=50;Day=1;OfferingDay=Offerings=0;if(save==null)return;if(!double.IsNaN(save.value)&&!double.IsInfinity(save.value))Value=Math.Max(0,Math.Min(100,save.value));if(save.day>=0)Day=save.day;if(save.offeringDay>=0)OfferingDay=save.offeringDay;if(save.offerings>=0&&save.offerings<=3)Offerings=save.offerings;}
 }
}
