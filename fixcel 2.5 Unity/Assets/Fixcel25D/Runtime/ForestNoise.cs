using System;

namespace Fixcel25D {
    // Port of TowerDefenseWeb/src/openworld/noise.ts; uint arithmetic matches Math.imul/>>>.
    public sealed class ForestRandom {
        uint state;
        public ForestRandom(int seed){state=unchecked((uint)(seed==0?1:seed));}
        public double Next(){unchecked{state+=0x6d2b79f5;uint t=(state^(state>>15))*(1|state);t=(t+((t^(t>>7))*(61|t)))^t;return (t^(t>>14))/4294967296.0;}}
    }
    public sealed class ForestNoise {
        readonly byte[] permutation=new byte[512];
        public ForestNoise(int seed){var rng=new ForestRandom(seed);var p=new byte[256];for(int i=0;i<256;i++)p[i]=(byte)i;for(int i=255;i>0;i--){int j=(int)(rng.Next()*(i+1));byte t=p[i];p[i]=p[j];p[j]=t;}for(int i=0;i<512;i++)permutation[i]=p[i&255];}
        static double Fade(double t)=>t*t*t*(t*(t*6-15)+10);
        static double Lerp(double a,double b,double t)=>a+t*(b-a);
        static double Grad(int hash,double x,double y){switch(hash&7){case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;case 4:return x;case 5:return -x;case 6:return y;default:return -y;}}
        public double Sample(double x,double y){
            int xi=(int)Math.Floor(x)&255,yi=(int)Math.Floor(y)&255;double xf=x-Math.Floor(x),yf=y-Math.Floor(y),u=Fade(xf),v=Fade(yf);
            int aa=permutation[permutation[xi]+yi],ab=permutation[permutation[xi]+yi+1],ba=permutation[permutation[xi+1]+yi],bb=permutation[permutation[xi+1]+yi+1];
            return Lerp(Lerp(Grad(aa,xf,yf),Grad(ba,xf-1,yf),u),Lerp(Grad(ab,xf,yf-1),Grad(bb,xf-1,yf-1),u),v);
        }
        public double Fbm(double x,double y,int octaves=4,double lacunarity=2,double gain=.5){double sum=0,amp=1,freq=1,norm=0;for(int i=0;i<octaves;i++){sum+=Sample(x*freq,y*freq)*amp;norm+=amp;amp*=gain;freq*=lacunarity;}return sum/norm;}
        public double Ridge(double x,double y,int octaves=3){double sum=0,amp=.5,freq=1,norm=0;for(int i=0;i<octaves;i++){double n=1-Math.Abs(Sample(x*freq,y*freq));sum+=n*n*amp;norm+=amp;amp*=.5;freq*=2.1;}return sum/norm;}
        public static double Smooth(double a,double b,double value){double t=Math.Max(0,Math.Min(1,(value-a)/(b-a)));return t*t*(3-2*t);}
    }
}
