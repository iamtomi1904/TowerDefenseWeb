using System;using System.Globalization;using System.Numerics;
namespace Fixcel25D {
 public static class SourceNumber {
 // ECMAScript toFixed: round the exact binary value, with ties toward the larger magnitude.
 public static string Fixed(double value,int digits){if(digits<0||digits>100)throw new ArgumentOutOfRangeException(nameof(digits));if(double.IsNaN(value))return "NaN";if(double.IsPositiveInfinity(value))return "Infinity";if(double.IsNegativeInfinity(value))return "-Infinity";if(Math.Abs(value)>=1e21)return value.ToString("R",CultureInfo.InvariantCulture).Replace("E","e");long bits=BitConverter.DoubleToInt64Bits(Math.Abs(value));int encoded=(int)((bits>>52)&2047),exponent=encoded==0?-1074:encoded-1023-52;long significand=(bits&0xfffffffffffffL)|(encoded==0?0:1L<<52);BigInteger numerator=new BigInteger(significand)*BigInteger.Pow(10,digits),denominator=BigInteger.One;if(exponent>=0)numerator<<=exponent;else denominator<<=-exponent;BigInteger result=BigInteger.DivRem(numerator,denominator,out var remainder);if(remainder*2>=denominator)result++;string text=result.ToString(CultureInfo.InvariantCulture);if(digits>0){text=text.PadLeft(digits+1,'0');text=text.Substring(0,text.Length-digits)+"."+text.Substring(text.Length-digits);}return(value<0?"-":"")+text;}
 }
}
