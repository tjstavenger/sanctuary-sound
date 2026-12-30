using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;

public static class CombinedDerived
{
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    static bool Finite(double x) { return !double.IsNaN(x) && !double.IsInfinity(x); }
    static double Number(string s)
    {
        double x = double.Parse(s, NumberStyles.Float, Inv);
        if (!Finite(x)) throw new InvalidDataException("Nonfinite number");
        return x;
    }
    static string N(double x)
    {
        if (!Finite(x)) throw new InvalidDataException("Nonfinite output");
        return x.ToString("R", Inv);
    }
    static string Field(string text, string key)
    {
        Match m = Regex.Match(text, "\"" + key + "\":\\[([^\\]]*)\\]");
        if (!m.Success) throw new InvalidDataException("Missing " + key);
        return m.Groups[1].Value;
    }
    static double[] Numbers(string s) { return Array.ConvertAll(s.Split(','), Number); }

    // Return linear pressure magnitudes relative to the louder input.
    public static double[] Magnitudes(double l, double lp, double r, double rp)
    {
        if (!Finite(l) || !Finite(lp) || !Finite(r) || !Finite(rp))
            throw new ArgumentException("Nonfinite input");
        double scale = Math.Max(l, r);
        double a = Math.Pow(10, (l-scale)/20), b = Math.Pow(10, (r-scale)/20);
        double angle = ((lp % 360) - (rp % 360)) * Math.PI / 180;
        // The half-angle form avoids subtracting nearly equal squared magnitudes.
        double magnitude = Math.Sqrt((a-b)*(a-b) + 4*a*b*Math.Pow(Math.Cos(angle/2), 2));
        if (magnitude <= 1e-12 * (a+b)) magnitude = 0;
        return new double[] { magnitude, Math.Sqrt((a*a+b*b)/2), magnitude/2, scale };
    }

    static IEnumerable<double[]> Export(string path)
    {
        foreach (string line in File.ReadLines(path))
        {
            string s = line.Trim();
            if (s.Length == 0 || s.StartsWith("*")) continue;
            string[] p = Regex.Split(s, @"\s+");
            if (p.Length != 3) throw new InvalidDataException("Invalid export row");
            yield return Array.ConvertAll(p, Number);
        }
    }

    public static double CheckRew(string left, string right, string sum)
    {
        int total=0, nonNull=0, within=0;
        using (var l=Export(left).GetEnumerator())
        using (var r=Export(right).GetEnumerator())
        using (var s=Export(sum).GetEnumerator())
        {
            while (true)
            {
                bool a=l.MoveNext(), b=r.MoveNext(), c=s.MoveNext();
                if (a != b || a != c) throw new InvalidDataException("REW grid length mismatch");
                if (!a) break;
                double[] x=l.Current, y=r.Current, z=s.Current;
                if (x[0] != y[0] || x[0] != z[0]) throw new InvalidDataException("REW grid mismatch");
                double[] m=Magnitudes(x[1],x[2],y[1],y[2]);
                double inputs=Math.Pow(10,(x[1]-m[3])/20)+Math.Pow(10,(y[1]-m[3])/20);
                total++;
                if (m[0]/inputs < 0.1) continue;
                nonNull++;
                if (Math.Abs(m[3]+20*Math.Log10(m[0])-z[1]) <= 0.5) within++;
            }
        }
        if (total == 0 || nonNull == 0) throw new InvalidDataException("Empty REW comparison");
        return (double)within/nonNull;
    }

    public static void Build(string input, string output, string[] statuses)
    {
        string json = File.ReadAllText(input);
        if (json.Contains("\"id\":\"new-LR-"))
            throw new InvalidDataException("The historical combined builder cannot rebuild the current measured L+R session. Use Build-CombinedExplorer.ps1.");
        double[] axis = Numbers(Field(json, "frequency_hz"));
        if (axis.Length < 180) throw new InvalidDataException("Short grid");
        for (int i=0; i<axis.Length; i++)
            if (axis[i] <= 0 || (i > 0 && axis[i] <= axis[i-1])) throw new InvalidDataException("Invalid grid");
        Match refs = Regex.Match(json, "\"session_reference_db\":\\{\"old\":([-0-9.Ee+]+),\"new\":([-0-9.Ee+]+)\\}");
        if (!refs.Success) throw new InvalidDataException("Missing session references");
        double[] reference = { Number(refs.Groups[1].Value), Number(refs.Groups[2].Value) };
        MatchCollection starts = Regex.Matches(json, "\"id\":\"(?:old|new)-[LR]-[0-9]+\"");
        if (starts.Count != 40 || statuses.Length != 20) throw new InvalidDataException("Expected 40 measurements and 20 statuses");
        var records = new Dictionary<string, double[][]>();
        for (int i=0; i<starts.Count; i++)
        {
            int end = i+1 < starts.Count ? starts[i+1].Index : json.IndexOf("],\"frequency_hz\"");
            if (end <= starts[i].Index) throw new InvalidDataException("Measurement boundary");
            string record = json.Substring(starts[i].Index, end-starts[i].Index);
            string id = starts[i].Value.Split('"')[3];
            double[] spl = Numbers(Field(record, "spl_db")), phase = Numbers(Field(record, "phase_degrees"));
            if (spl.Length != axis.Length || phase.Length != axis.Length) throw new InvalidDataException("Grid length mismatch " + id);
            records.Add(id, new double[][] { spl, phase });
        }
        const int count = 180;
        int[] edges = new int[count+1];
        double[] centers = new double[count];
        int index = 0;
        for (int i=0; i<=count; i++)
        {
            double edge = axis[0]*Math.Pow(axis[axis.Length-1]/axis[0], (double)i/count);
            while (index < axis.Length && axis[index] < edge) index++;
            edges[i] = index;
            if (i<count) centers[i] = axis[0]*Math.Pow(axis[axis.Length-1]/axis[0], (i+0.5)/count);
        }
        edges[count] = axis.Length;
        var bld = new StringBuilder();
        bld.Append("{\"schema_version\":1,\"method_version\":1,\"purpose\":\"Modeled data; public eligibility follows the review report\",\"units\":\"relative dB\",\"timing_validation\":\"See per-pair review basis and physical reference status\",\"assumptions\":\"Coherent mono, unchanged gain, polarity and shared timing, linear system\",\"normalization\":\"Subtract shared session reference after combining raw pressure\",\"aggregation\":\"Arithmetic mean of relative dB on 180 log display intervals; null if any cancellation\",\"frequency_hz\":[");
        for (int i=0; i<count; i++) { if (i>0) bld.Append(','); bld.Append(N(centers[i])); }
        bld.Append("],\"session_reference_db\":{\"old\":"+N(reference[0])+",\"new\":"+N(reference[1])+"},\"session_coverage\":{");
        for (int session=0; session<2; session++)
        {
            if (session>0) bld.Append(',');
            bld.Append("\""+(session == 0 ? "old" : "new")+"\":{\"pair_count\":10,\"samples_per_display_bin\":[");
            for (int bin=0; bin<count; bin++) { if (bin>0) bld.Append(','); bld.Append(10*(edges[bin+1]-edges[bin])); }
            bld.Append("]}");
        }
        bld.Append("},\"pairs\":[");
        int pairIndex = 0;
        for (int session=0; session<2; session++) for (int location=1; location<=10; location++)
        {
            string name = session == 0 ? "old" : "new";
            string left = name+"-L-"+location, right = name+"-R-"+location;
            if (!records.ContainsKey(left) || !records.ContainsKey(right)) throw new InvalidDataException("Missing pair " + name+location);
            string status = statuses[pairIndex];
            if (status != "partial" && status != "fail" && status != "pass") throw new InvalidDataException("Invalid status");
            if (pairIndex++ > 0) bld.Append(',');
            bld.Append("{\"session\":\""+name+"\",\"location_id\":"+location+",\"left_id\":\""+left+"\",\"right_id\":\""+right+"\",\"timing_status\":\""+status+"\",\"public_prediction_allowed\":"+(status == "pass" ? "true" : "false"));
            double[][] l = records[left], r = records[right];
            double[][] values = new double[][] { new double[count], new double[count], new double[count] };
            double[][] powers = new double[][] { new double[count], new double[count], new double[count] };
            int[] zeros = new int[count], coverage = new int[count];
            for (int bin=0; bin<count; bin++)
            {
                if (edges[bin+1] <= edges[bin]) throw new InvalidDataException("Empty display bin");
                coverage[bin] = edges[bin+1]-edges[bin];
                for (int j=edges[bin]; j<edges[bin+1]; j++)
                {
                    double[] m = Magnitudes(l[0][j], l[1][j], r[0][j], r[1][j]);
                    for (int method=0; method<3; method++)
                    {
                        if (m[method] == 0) { if (method == 0) zeros[bin]++; continue; }
                        double relative = m[3]+20*Math.Log10(m[method])-reference[session];
                        values[method][bin] += relative;
                        powers[method][bin] += Math.Pow(10, relative/10);
                    }
                }
            }
            string[] powerMethods = { "predicted_sum_mean_relative_power", "rms_mean_relative_power", "vector_average_mean_relative_power" };
            for (int method=0; method<3; method++)
            {
                bld.Append(",\""+powerMethods[method]+"\":[");
                for (int bin=0; bin<count; bin++)
                {
                    if (bin>0) bld.Append(',');
                    bld.Append(N(powers[method][bin]/coverage[bin]));
                }
                bld.Append(']');
            }
            string[] methods = { "predicted_sum_relative_db", "rms_average_relative_db", "vector_average_relative_db" };
            for (int method=0; method<3; method++)
            {
                bld.Append(",\""+methods[method]+"\":[");
                for (int bin=0; bin<count; bin++)
                {
                    if (bin>0) bld.Append(',');
                    bld.Append(method == 0 || method == 2 ? (zeros[bin] > 0 ? "null" : N(values[method][bin]/coverage[bin])) : N(values[method][bin]/coverage[bin]));
                }
                bld.Append(']');
            }
            foreach (string entry in new string[] { "sample_count", "zero_pressure_count" })
            {
                int[] arr = entry == "sample_count" ? coverage : zeros;
                bld.Append(",\""+entry+"\":[");
                for (int i=0; i<count; i++) { if (i>0) bld.Append(','); bld.Append(arr[i]); }
                bld.Append(']');
            }
            bld.Append('}');
        }
        bld.Append("]}\n");
        File.WriteAllText(output, bld.ToString(), new UTF8Encoding(false));
    }
}
