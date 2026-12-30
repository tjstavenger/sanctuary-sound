using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

// Dependency-free helper compiled by Build-RewData.ps1 on Windows PowerShell.
public static class RewDataBuilder
{
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);
    static double Number(string s)
    {
        double n = double.Parse(s, NumberStyles.Float, Inv);
        if (double.IsNaN(n) || double.IsInfinity(n)) throw new InvalidDataException("Nonfinite number: " + s);
        return n;
    }
    static string N(double n) { return n.ToString("R", Inv); }
    static string Q(string s)
    {
        StringBuilder b = new StringBuilder("\"");
        foreach (char c in s)
        {
            if (c == '"' || c == '\\') b.Append('\\').Append(c);
            else if (c < 32) b.Append("\\u").Append(((int)c).ToString("x4", Inv));
            else b.Append(c);
        }
        return b.Append('"').ToString();
    }
    static string Hash(string path)
    {
        using (var sha = SHA256.Create())
        using (var f = File.OpenRead(path))
            return BitConverter.ToString(sha.ComputeHash(f)).Replace("-", "").ToLowerInvariant();
    }
    static string TextHash(string path)
    {
        string normalized = File.ReadAllText(path).Replace("\r\n", "\n").Replace("\r", "\n");
        using (var sha = SHA256.Create())
            return BitConverter.ToString(sha.ComputeHash(Utf8.GetBytes(normalized))).Replace("-", "").ToLowerInvariant();
    }
    static string Rel(string root, string path)
    {
        return path.Substring(root.Length + 1).Replace('\\', '/');
    }
    static StreamWriter Writer(string path)
    {
        var writer = new StreamWriter(path, false, Utf8);
        writer.NewLine = "\n";
        return writer;
    }
    static void Array(StreamWriter w, IList<string> values)
    {
        w.Write("[");
        for (int i = 0; i < values.Count; i++) { if (i > 0) w.Write(","); w.Write(values[i]); }
        w.Write("]");
    }
    static string[] Parts(string s) { return Regex.Split(s.Trim(), @"\s+"); }
    static string Csv(string s) { return "\"" + s.Replace("\"", "\"\"") + "\""; }

    static void Metrics(string path, string name, string id, StreamWriter json, StreamWriter csv)
    {
        bool foundName = false;
        int rows = 0;
        json.Write("[");
        foreach (string line in File.ReadLines(path))
        {
            if (line == "Measurement: " + name) foundName = true;
            if (!Regex.IsMatch(line, @"^(\d+|full) 1/")) continue;
            if (!foundName) throw new InvalidDataException("RT name mismatch: " + path);
            string[] p = Parts(line);
            if (p.Length != 18 || p[1] != "1/3" || p[13] != "Forward")
                throw new InvalidDataException("RT format: " + path);
            int[] cols = { 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17 };
            string[] keys = { "edt_s", "edt_r", "t20_s", "t20_r", "t30_s", "t30_r", "topt_s", "topt_r",
                "topt_start_db", "topt_end_db", "t60m_s", "c50_db", "c80_db", "d50_percent", "ts_s" };
            if (rows++ > 0) json.Write(",");
            json.Write("{\"band_hz\":" + (p[0] == "full" ? "null" : N(Number(p[0]))));
            json.Write(",\"filter\":" + Q(p[13]));
            csv.Write(Csv(id) + "," + Csv(p[0]) + "," + Csv(p[13]));
            for (int j = 0; j < cols.Length; j++)
            {
                double v = Number(p[cols[j]]);
                string value = j == 10 ? "null" : N(v);
                if (j == 10 && v != 0) throw new InvalidDataException("Unexpected T60M: " + path);
                json.Write("," + Q(keys[j]) + ":" + value);
                csv.Write("," + (value == "null" ? "" : value));
            }
            json.Write("}");
            csv.WriteLine();
        }
        if (rows != 24) throw new InvalidDataException("RT band count: " + path);
        json.Write("]");
    }

    public static void Build(string root, string output)
    {
        // Stage outputs so a failed validation leaves the previous dataset intact.
        string stage = Path.Combine(output, "build-" + Guid.NewGuid().ToString("N") + ".tmp");
        Directory.CreateDirectory(stage);
        string[] sessions = { "old-speakers-2026-01-03", "new-speakers-2026-12-29" };
        List<string> axis = null;
        double[] sessionSums = new double[2];
        int[] sessionCounts = new int[2];
        var refs = new List<string>();
        using (var json = Writer(Path.Combine(stage, "measurements.json")))
        using (var csv = Writer(Path.Combine(stage, "measurements.csv")))
        using (var rtCsv = Writer(Path.Combine(stage, "decay-bands.csv")))
        {
            csv.WriteLine("id,session,speaker,number,original_name,reference_mean_db,spl_export,rt_export");
            rtCsv.WriteLine("id,band_hz,filter,edt_s,edt_r,t20_s,t20_r,t30_s,t30_r,topt_s,topt_r,topt_start_db,topt_end_db,t60m_s,c50_db,c80_db,d50_percent,ts_s");
            json.Write("{\"schema_version\":1,\"status\":\"REW export measurements and derived metrics\",");
            json.Write("\"units\":{\"frequency\":\"Hz\",\"spl\":\"dB\",\"phase\":\"degrees\"},");
            json.Write("\"normalization\":{\"method\":\"Subtract session reference mean dB from each SPL sample\",");
            json.Write("\"reference_band_hz\":[500,2000],\"smoothing\":\"none\",");
            json.Write("\"weighting\":\"Arithmetic mean of linear-grid SPL bins per curve, then equal mean of 20 curves\",");
            json.Write("\"caution\":\"Playback levels may differ; normalized values describe relative shape only\"},");
            json.Write("\"location_mapping\":\"Number maps to the operator-confirmed physical measurement location used across both sessions\",");
            json.Write("\"missing\":\"T60M unavailable; null. Full-band rows have null band_hz.\",");
            json.Write("\"sessions\":[");
            for (int s = 0; s < 2; s++)
            {
                if (s > 0) json.Write(",");
                string mdat = Path.Combine(root, "source-data", "rew", s == 0 ? sessions[s] + ".mdat" : "sanctuary-2026-12-29-raw.mdat");
                json.Write("{\"id\":" + Q(s == 0 ? "old" : "new") + ",\"source_mdat\":" + Q(Rel(root, mdat))
                    + ",\"sha256\":" + Q(Hash(mdat)));
                if (s == 1) { string lr = Path.Combine(root, "source-data", "rew", "sanctuary-2026-12-29-lr.mdat");
                    json.Write(",\"combined_source_mdat\":" + Q(Rel(root, lr)) + ",\"combined_sha256\":" + Q(Hash(lr))); }
                json.Write("}");
            }
            json.Write("],\"measurements\":[");
            int index = 0;
            for (int s = 0; s < 2; s++)
            foreach (string side in (s == 0 ? new string[] { "L", "R" } : new string[] { "L", "R", "LR" }))
            for (int num = 1; num <= 10; num++)
            {
                string session = s == 0 ? "old" : "new";
                string name = s == 0 ? num + " " + side + " Jan 3" : (side == "LR" ? "L+R" : side) + " " + num + " Dec 29";
                string id = session + "-" + side + "-" + num;
                string dir = Path.Combine(root, "source-data", "rew", "exports");
                string spl = Path.Combine(dir, "spl", sessions[s], name + ".txt");
                string rt = Path.Combine(dir, "rt60", sessions[s], "RT60_" + name + ".txt");
                var hz = new List<string>(); var splValues = new List<string>(); var phase = new List<string>();
                bool named = false, columns = false, unsmoothed = false;
                double last = 0, sum = 0; int count = 0;
                foreach (string line in File.ReadLines(spl))
                {
                    if (line == "* Measurement: " + name) named = true;
                    if (line == "* Smoothing: None") unsmoothed = true;
                    if (line == "* Freq(Hz) SPL(dB) Phase(degrees)") columns = true;
                    if (line.StartsWith("*") || string.IsNullOrWhiteSpace(line)) continue;
                    if (!named || !columns || !unsmoothed) throw new InvalidDataException("SPL header: " + spl);
                    string[] p = Parts(line);
                    if (p.Length != 3) throw new InvalidDataException("SPL columns: " + spl);
                    double f = Number(p[0]), v = Number(p[1]); Number(p[2]);
                    if (f <= last) throw new InvalidDataException("SPL order: " + spl);
                    last = f;
                    if (f >= 500 && f <= 2000) { sum += v; count++; }
                    hz.Add(N(f)); splValues.Add(N(v)); phase.Add(N(Number(p[2])));
                }
                if (hz.Count == 0 || count == 0) throw new InvalidDataException("Empty SPL: " + spl);
                if (axis == null) axis = hz;
                else
                {
                    if (axis.Count != hz.Count) throw new InvalidDataException("Grid length: " + spl);
                    for (int j = 0; j < hz.Count; j++)
                        if (axis[j] != hz[j]) throw new InvalidDataException("Grid mismatch: " + spl + " row " + j);
                }
                double mean = sum / count;
                if (side != "LR") { sessionSums[s] += mean; sessionCounts[s]++; }
                if (index++ > 0) json.Write(",");
                json.Write("{\"id\":" + Q(id) + ",\"session\":" + Q(session) + ",\"speaker\":" + Q(side)
                    + ",\"number\":" + num + ",\"original_name\":" + Q(name));
                json.Write(",\"spl_export\":" + Q(Rel(root, spl)) + ",\"spl_sha256\":" + Q(TextHash(spl))
                    + ",\"rt_export\":" + Q(Rel(root, rt)) + ",\"rt_sha256\":" + Q(TextHash(rt)));
                json.Write(",\"reference_mean_db\":" + N(mean) + ",\"spl_db\":"); Array(json, splValues);
                json.Write(",\"phase_degrees\":"); Array(json, phase);
                json.Write(",\"rew_metrics\":"); Metrics(rt, name, id, json, rtCsv);
                json.Write("}");
                csv.WriteLine(Csv(id) + "," + Csv(session) + "," + Csv(side) + "," + num + "," + Csv(name)
                    + "," + N(mean) + "," + Csv(Rel(root, spl)) + "," + Csv(Rel(root, rt)));
            }
            json.Write("],\"frequency_hz\":"); Array(json, axis);
            json.Write(",\"session_reference_db\":{\"old\":" + N(sessionSums[0] / sessionCounts[0])
                + ",\"new\":" + N(sessionSums[1] / sessionCounts[1]) + "}}");
        }
        foreach (string file in new string[] { "measurements.json", "measurements.csv", "decay-bands.csv" })
            File.Copy(Path.Combine(stage, file), Path.Combine(output, file), true);
        Directory.Delete(stage, true);
        Console.WriteLine("Built 50 measurements; verified " + axis.Count + " shared frequency bins.");
    }
}
