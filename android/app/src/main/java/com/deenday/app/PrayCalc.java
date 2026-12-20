package com.deenday.app;
import java.util.Calendar; import java.util.TimeZone; import java.util.HashMap; import java.util.Map;
/** Fix #116 lifetime: native port of praycalc.js so prayer alarms recompute
    correct solar times every day forever, even if app never opened again. */
public final class PrayCalc {
 private PrayCalc(){}
 static double D2R=Math.PI/180,R2D=180/Math.PI;
 static double fixA(double a){return a-360*Math.floor(a/360);}
 static double fixH(double a){return a-24*Math.floor(a/24);}
 static double julian(int y,int m,int d){if(m<=2){y--;m+=12;}int A=y/100,B=2-A+A/4;return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5;}
 static double[] sun(double jd){double D=jd-2451545,g=fixA(357.529+0.98560028*D),q=fixA(280.459+0.98564736*D);
  double L=fixA(q+1.915*Math.sin(g*D2R)+0.020*Math.sin(2*g*D2R)),e=23.439-0.00000036*D;
  double decl=Math.asin(Math.sin(e*D2R)*Math.sin(L*D2R))*R2D;
  double RA=fixH(Math.atan2(Math.cos(e*D2R)*Math.sin(L*D2R),Math.cos(L*D2R))*R2D/15);
  return new double[]{decl,q/15-RA};}
 static Double angleTime(double angle,double noon,double lat,double decl,boolean ccw){
  double c=(Math.sin(angle*D2R)-Math.sin(decl*D2R)*Math.sin(lat*D2R))/(Math.cos(decl*D2R)*Math.cos(lat*D2R));
  if(c>1||c<-1)return null;double H=Math.acos(c)*R2D/15;return ccw?noon-H:noon+H;}
 // method: fajr, isha(-1=90min), maghribMin
 static double[] params(int m){switch(m){
  case 0:return new double[]{16,14,4};case 1:return new double[]{18,18,0};case 2:return new double[]{15,15,0};
  case 3:return new double[]{18,17,0};case 4:return new double[]{18.5,-90,0};case 5:return new double[]{19.5,17.5,0};
  case 7:return new double[]{17.7,14,4.5};case 8:return new double[]{19.5,-90,0};case 9:return new double[]{18,17.5,0};
  case 10:return new double[]{18,-90,0};case 11:return new double[]{20,18,0};case 12:return new double[]{12,12,0};
  case 13:return new double[]{18,17,0};case 14:return new double[]{16,15,0};case 15:return new double[]{18,18,0};
  case 16:return new double[]{18.2,18.2,0};case 19:return new double[]{18,17,0};case 20:return new double[]{20,18,0};
  case 21:return new double[]{19,17,0};case 22:return new double[]{18,18,0};
  default:return new double[]{18,18,0};}}
 /** minutes-of-day map in tz for date (y,m,d in tz). */
 public static Map<String,Integer> minutes(int y,int mo,int d,double lat,double lon,int method,int school,TimeZone tz){
  Map<String,Integer> out=new HashMap<>();
  Calendar cal=Calendar.getInstance(tz);cal.clear();cal.set(y,mo-1,d,12,0,0);
  double tzv=tz.getOffset(cal.getTimeInMillis())/3600000.0;
  double[][] days=new double[2][8]; // fajr sunrise dhuhr asr sunset maghrib isha imsak (hours, may null->NaN)
  for(int k=0;k<2;k++){
   Calendar c=(Calendar)cal.clone();c.add(Calendar.DAY_OF_YEAR,k);
   double jd=julian(c.get(Calendar.YEAR),c.get(Calendar.MONTH)+1,c.get(Calendar.DAY_OF_MONTH));
   double[] sp=sun(jd);double noon=fixH(12-sp[1]);double[] p=params(method);
   Double sunrise=angleTime(-0.833,noon,lat,sp[0],true),sunset=angleTime(-0.833,noon,lat,sp[0],false);
   Double fajr=angleTime(-p[0],noon,lat,sp[0],true);
   Double isha=p[1]<0?(sunset==null?null:sunset+(-p[1])/60):angleTime(-p[1],noon,lat,sp[0],false);
   double asrAngle=Math.atan(1/((school==1?2:1)+Math.tan(Math.abs((lat-sp[0])*D2R))))*R2D;
   Double asr=angleTime(asrAngle,noon,lat,sp[0],false);
   Double maghrib=sunset==null?null:sunset+p[2]/60;
   Double imsak=fajr==null?null:fajr-10.0/60;
   Double[] v={fajr,sunrise,noon+1.0/60,asr,sunset,maghrib,isha,imsak};
   int[] iht=method==17?new int[]{2,-2,2,3,3,3,3,2}:new int[8];
   for(int i=0;i<8;i++)days[k][i]=v[i]==null?Double.NaN:fixH(v[i]+iht[i]/60.0+tzv-lon/15);
  }
  String[] keys={"Fajr","Sunrise","Dhuhr","Asr","Sunset","Maghrib","Isha","Imsak"};
  for(int i=0;i<8;i++)if(!Double.isNaN(days[0][i]))out.put(keys[i],(int)Math.round(days[0][i]*60)%1440);
  if(!Double.isNaN(days[0][4])&&!Double.isNaN(days[1][1])){
   double night=fixH(days[1][1]+24-days[0][4]);
   out.put("Midnight",(int)Math.round(fixH(days[0][4]+night/2)*60)%1440);
   out.put("Firstthird",(int)Math.round(fixH(days[0][4]+night/3)*60)%1440);
   out.put("Lastthird",(int)Math.round(fixH(days[0][4]+2*night/3)*60)%1440);}
  return out;}
}
