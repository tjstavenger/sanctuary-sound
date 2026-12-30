using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;

public static class FloorBands
{
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    static readonly string[] Names = { "bass", "mid", "treble", "full", "speech" };
    static readonly int[] SmoothCenters = { 500, 1000, 2000, 4000, 8000 };
    // Microphone channels use a 150 Hz high-pass filter.
    const double MicrophoneHighPassHz = 150;
    static readonly double[,] Limits = { {MicrophoneHighPassHz,250}, {250,2000}, {2000,8000}, {MicrophoneHighPassHz,20000}, {250,8000} };

    // Keep samples below the high-pass cutoff out of coverage summaries.
    static double Boundary(double[] axis, int index, bool applyHighPass)
    {
        if (applyHighPass && axis[index] < MicrophoneHighPassHz && axis[index+1] >= MicrophoneHighPassHz)
            return MicrophoneHighPassHz;
        return Math.Sqrt(axis[index]*axis[index+1]);
    }
    static bool Finite(double x) { return !double.IsNaN(x) && !double.IsInfinity(x); }
    static string N(double x) { return x.ToString("R", Inv); }
    static double[] ArrayField(string json, string key)
    {
        Match m = Regex.Match(json, (char)34 + key + (char)34 + @":\[([^\]]*)\]");
        if (!m.Success) throw new InvalidDataException("Missing " + key);
        return Array.ConvertAll(m.Groups[1].Value.Split(','), s =>
            s == "null" ? double.NaN : double.Parse(s, NumberStyles.Float, Inv));
    }

    // Each sample owns the interval between adjacent log-frequency midpoints.
    public static double? Mean(double[] axis, double[] db, double low, double high, double reference)
    {
        if (axis.Length < 2 || db.Length != axis.Length || low <= 0 || high <= low || !Finite(reference))
            throw new ArgumentException("Invalid band input");
        double lo = Math.Max(low, axis[0]), hi = Math.Min(high, axis[axis.Length-1]);
        if (hi <= lo) return null;
        double power = 0, width = 0;
        for (int i = 0; i < axis.Length; i++)
        {
            if (!Finite(axis[i]) || axis[i] <= 0 || (i > 0 && axis[i] <= axis[i-1]))
                throw new ArgumentException("Invalid frequency grid");
            double left = i == 0 ? axis[0] : Boundary(axis, i-1, low >= MicrophoneHighPassHz);
            double right = i == axis.Length-1 ? axis[i] : Boundary(axis, i, low >= MicrophoneHighPassHz);
            double w = Math.Log(Math.Min(right, hi) / Math.Max(left, lo));
            if (w <= 0) continue;
            // Negative infinity denotes a true cancellation; NaN denotes missing data.
            if (double.IsNaN(db[i]) || double.IsPositiveInfinity(db[i])) return null;
            if (!double.IsNegativeInfinity(db[i])) power += w * Math.Pow(10, (db[i]-reference)/10);
            width += w;
        }
        return power > 0 && width > 0 && Finite(power) ? (double?)(10*Math.Log10(power/width)) : null;
    }

    public static void Build(string input, string output, string[] approvals)
    {
        string json = File.ReadAllText(input);
        double[] axis = ArrayField(json, "frequency_hz");
        Match refs = Regex.Match(json, @"""session_reference_db"":\{""old"":([-0-9.Ee+]+),""new"":([-0-9.Ee+]+)\}");
        if (!refs.Success) throw new InvalidDataException("Missing references");
        double[] reference = { double.Parse(refs.Groups[1].Value, Inv), double.Parse(refs.Groups[2].Value, Inv) };
        var ranges = new Dictionary<string, double[]>();
        foreach (string approval in approvals)
        {
            string[] parts = approval.Split(':');
            ranges.Add(parts[0], new double[] { double.Parse(parts[1], Inv), double.Parse(parts[2], Inv) });
        }
        var records = new Dictionary<string, double[][]>();
        MatchCollection starts = Regex.Matches(json, "\"id\":\"(?:old|new)-(?:LR|L|R)-[0-9]+\"");
        if (starts.Count != 50) throw new InvalidDataException("Expected 50 measurements");
        for (int i = 0; i < starts.Count; i++)
        {
            int end = i+1 < starts.Count ? starts[i+1].Index : json.IndexOf("],\"frequency_hz\"");
            string record = json.Substring(starts[i].Index, end-starts[i].Index);
            string id = starts[i].Value.Split('"')[3];
            double[] spl = ArrayField(record, "spl_db"), phase = ArrayField(record, "phase_degrees");
            if (spl.Length != axis.Length || phase.Length != axis.Length) throw new InvalidDataException("Grid mismatch");
            records.Add(id, new double[][] { spl, phase });
        }
        var b = new StringBuilder();
        b.Append("{\"schema_version\":1,\"bands\":[");
        for (int band=0; band<Names.Length; band++)
        {
            if (band > 0) b.Append(',');
            double lo = Math.Max(axis[0],Limits[band,0]), hi = Math.Min(axis[axis.Length-1],Limits[band,1]);
            int samples = 0;
            for (int i=0; i<axis.Length; i++)
            {
                double left = i == 0 ? axis[0] : Boundary(axis, i-1, lo >= MicrophoneHighPassHz);
                double right = i == axis.Length-1 ? axis[i] : Boundary(axis, i, lo >= MicrophoneHighPassHz);
                if (Math.Min(right,hi) > Math.Max(left,lo)) samples++;
            }
            b.Append("{\"id\":\""+Names[band]+"\",\"effective_hz\":["+N(lo)+","+N(hi)+"],\"sample_count\":"+samples+"}");
        }
        b.Append("],\"smoothing\":{\"method\":\"log-frequency weighted power mean\",\"octave_fraction\":6,\"centers_hz\":[500,1000,2000,4000,8000]},\"records\":[");
        int count=0;
        for (int session=0; session<2; session++) for (int number=1; number<=10; number++)
        {
            string name = session == 0 ? "old" : "new";
            double[][] l = records[name+"-L-"+number], r = records[name+"-R-"+number];
            foreach (string speaker in new string[] { "L", "R", "LR" })
            {
                if (count++ > 0) b.Append(',');
                double[] db = speaker == "L" ? l[0] : r[0];
                double[] range = null;
                if (speaker == "LR" && session == 1)
                {
                    db = records["new-LR-"+number][0];
                    range = new double[] { axis[0], axis[axis.Length-1] };
                }
                else if (speaker == "LR")
                {
                    ranges.TryGetValue(name+"-"+number, out range);
                    db = new double[axis.Length];
                    for (int j=0; j<axis.Length; j++)
                    {
                        if (range == null || !Finite(l[0][j]) || !Finite(l[1][j]) || !Finite(r[0][j]) || !Finite(r[1][j])) { db[j] = double.NaN; continue; }
                        double[] m = CombinedDerived.Magnitudes(l[0][j],l[1][j],r[0][j],r[1][j]);
                        db[j] = m[0] == 0 ? double.NegativeInfinity : m[3]+20*Math.Log10(m[0]);
                    }
                }
                b.Append("{\"session\":\""+name+"\",\"speaker\":\""+speaker+"\",\"number\":"+number+",\"values\":{");
                for (int band=0; band<Names.Length; band++)
                {
                    if (band > 0) b.Append(',');
                    double lo = Math.Max(axis[0],Limits[band,0]), hi = Math.Min(axis[axis.Length-1],Limits[band,1]);
                    double? value = speaker == "LR" && (range == null || range[0] > lo || range[1] < hi)
                        ? null : Mean(axis,db,lo,hi,reference[session]);
                    b.Append("\""+Names[band]+"\":"+(value.HasValue ? N(value.Value) : "null"));
                }
                b.Append("},\"smoothed\":{");
                for (int center=0; center<SmoothCenters.Length; center++)
                {
                    if (center > 0) b.Append(',');
                    double lo = SmoothCenters[center] / Math.Pow(2, 1.0/12), hi = SmoothCenters[center] * Math.Pow(2, 1.0/12);
                    double? value = speaker == "LR" && (range == null || range[0] > lo || range[1] < hi)
                        ? null : Mean(axis,db,lo,hi,reference[session]);
                    b.Append("\""+SmoothCenters[center]+"\":"+(value.HasValue ? N(value.Value) : "null"));
                }
                b.Append("}}");
            }
        }
        b.Append("]}\n");
        File.WriteAllText(output,b.ToString(),new UTF8Encoding(false));
    }
}
