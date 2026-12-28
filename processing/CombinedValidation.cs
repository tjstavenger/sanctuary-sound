using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;

public class CombinedBinResult {
    public int rows, near_null, non_null, within_0_5_db, diagnostic_flags;
    public double max_db_error, max_normalized_error;
    public double max_db_error_hz, max_normalized_error_hz;
    public double? flag_first_hz, flag_last_hz;
}
public static class CombinedValidation {
    static readonly CultureInfo C = CultureInfo.InvariantCulture;
    public static double Magnitude(double l, double lp, double r, double rp) {
        double scale = Math.Max(l, r);
        double a = Math.Pow(10, (l-scale)/20), b = Math.Pow(10, (r-scale)/20);
        double p = (lp-rp)*Math.PI/180;
        return Math.Sqrt(Math.Max(0, a*a+b*b+2*a*b*Math.Cos(p))) / (a+b);
    }
    static IEnumerable<double[]> Read(string path) {
        bool data = false;
        foreach (string raw in File.ReadLines(path)) {
            string s = raw.Trim();
            if (s == "* Freq(Hz) SPL(dB) Phase(degrees)") { data = true; continue; }
            if (s.Length == 0 || s.StartsWith("*")) continue;
            if (!data) throw new InvalidDataException("Missing column header: " + path);
            string[] parts = s.Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length != 3) throw new InvalidDataException("Invalid row: " + path);
            double[] v = Array.ConvertAll(parts, x => Double.Parse(x, C));
            foreach (double n in v) if (Double.IsNaN(n) || Double.IsInfinity(n)) throw new InvalidDataException("Nonfinite row");
            yield return v;
        }
    }
    public static void CheckGrid(string reference, string left, string right) {
        int rows = 0;
        using (var a = Read(reference).GetEnumerator())
        using (var b = Read(left).GetEnumerator())
        using (var c = Read(right).GetEnumerator()) {
            while (true) {
                bool ha = a.MoveNext(), hb = b.MoveNext(), hc = c.MoveNext();
                if (ha != hb || ha != hc) throw new InvalidDataException("Unequal grid lengths");
                if (!ha) break;
                if (a.Current[0] != b.Current[0] || a.Current[0] != c.Current[0])
                    throw new InvalidDataException("Grid mismatch");
                rows++;
            }
        }
        if (rows == 0) throw new InvalidDataException("Empty grid");
    }
    public static CombinedBinResult Compare(string left, string right, string sum) {
        var result = new CombinedBinResult();
        double prev = 0;
        using (var l = Read(left).GetEnumerator())
        using (var r = Read(right).GetEnumerator())
        using (var s = Read(sum).GetEnumerator()) {
            while (true) {
                bool hl=l.MoveNext(), hr=r.MoveNext(), hs=s.MoveNext();
                if (hl != hr || hl != hs) throw new InvalidDataException("Unequal grid lengths");
                if (!hl) break;
                var x=l.Current; var y=r.Current; var z=s.Current;
                if (x[0] <= prev || x[0] != y[0] || x[0] != z[0]) throw new InvalidDataException("Grid mismatch");
                prev=x[0]; result.rows++;
                double scale=Math.Max(x[1],y[1]);
                double a=Math.Pow(10,(x[1]-scale)/20), b=Math.Pow(10,(y[1]-scale)/20);
                double ratio=Magnitude(x[1],x[2],y[1],y[2]);
                double refRatio=Math.Pow(10,(z[1]-scale)/20)/(a+b);
                double err=Math.Abs(ratio-refRatio);
                if (err > result.max_normalized_error) {
                    result.max_normalized_error=err; result.max_normalized_error_hz=x[0];
                }
                if (err > 0.03) {
                    result.diagnostic_flags++;
                    if (!result.flag_first_hz.HasValue) result.flag_first_hz=x[0];
                    result.flag_last_hz=x[0];
                }
                if (ratio < 0.1) { result.near_null++; continue; }
                result.non_null++;
                double dbErr=Math.Abs(20*Math.Log10(ratio/refRatio));
                if (dbErr <= 0.5) result.within_0_5_db++;
                if (dbErr > result.max_db_error) { result.max_db_error=dbErr; result.max_db_error_hz=x[0]; }
            }
        }
        if (result.rows == 0) throw new InvalidDataException("Empty grid");
        return result;
    }
}
