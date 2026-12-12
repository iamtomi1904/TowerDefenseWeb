namespace Fixcel25D{public partial class PixelGame{
 public void TickLeyDays(){if(Settlement==null||LeyBalance==null||InDream)return;int woodcutters=0,miners=0,farmers=0;foreach(var resident in Settlement.Residents){if(resident.role=="woodcutter")woodcutters++;else if(resident.role=="miner")miners++;else if(resident.role=="farmer")farmers++;}LeyBalance.AdvanceDays(State.day,woodcutters,miners,farmers,Settlement.Stored("black_sap"));}
}}
