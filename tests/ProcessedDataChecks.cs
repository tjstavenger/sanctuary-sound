using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Runtime.Serialization.Json;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Xml;

public static class ProcessedDataChecks
{
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
    static void Require(bool condition, string message)
    {
        if (!condition) throw new InvalidDataException(message);
    }
    static double Number(string s) { return double.Parse(s, NumberStyles.Float, Inv); }
    static string Hash(string path)
    {
        string normalized = File.ReadAllText(path).Replace("\r\n", "\n").Replace("\r", "\n");
        using (var sha = SHA256.Create())
            return BitConverter.ToString(sha.ComputeHash(new System.Text.UTF8Encoding(false).GetBytes(normalized))).Replace("-", "").ToLowerInvariant();
    }
    static string Field(string text, string key)
    {
        Match m = Regex.Match(text, "\"" + key + "\":\\[([^\\]]*)\\]");
        Require(m.Success, "Missing array " + key);
        return m.Groups[1].Value;
    }
    static string StringField(string text, string key)
    {
        Match m = Regex.Match(text, "\"" + key + "\":\"([^\"]*)\"");
        Require(m.Success, "Missing field " + key);
        return m.Groups[1].Value;
    }
    public static void Run(string root, string output)
    {
        string path = Path.Combine(output, "measurements.json");
        using (var stream = File.OpenRead(path))
        using (var reader = JsonReaderWriterFactory.CreateJsonReader(stream, XmlDictionaryReaderQuotas.Max))
            while (reader.Read()) { }
        string json = File.ReadAllText(path);
        Require(!json.Contains("Dec 26") && !json.Contains("2026-12-26"),
            "Withdrawn measurement session returned to processed data");
        string[] axis = Field(json, "frequency_hz").Split(',');
        Require(axis.Length == 54477, "Unexpected axis length");
        MatchCollection starts = Regex.Matches(json, "\"id\":\"(?:old|new)-(?:LR|L|R)-[0-9]+\"");
        Require(starts.Count == 50, "Expected 50 measurements");
        var ids = new HashSet<string>();
        double[] sums = new double[2]; int[] counts = new int[2];
        for (int i = 0; i < starts.Count; i++)
        {
            int end = i + 1 < starts.Count ? starts[i + 1].Index : json.IndexOf("],\"frequency_hz\"");
            Require(end > starts[i].Index, "Measurement boundary");
            string record = json.Substring(starts[i].Index, end - starts[i].Index);
            string id = StringField(record, "id");
            Require(ids.Add(id), "Duplicate " + id);
            string name = StringField(record, "original_name");
            Require(!name.Contains("Dec 26"), "Withdrawn measurement name");
            string splPath = Path.Combine(root, StringField(record, "spl_export").Replace('/', Path.DirectorySeparatorChar));
            string rtPath = Path.Combine(root, StringField(record, "rt_export").Replace('/', Path.DirectorySeparatorChar));
            Require(Hash(splPath) == StringField(record, "spl_sha256"), "SPL hash " + id);
            Require(Hash(rtPath) == StringField(record, "rt_sha256"), "RT hash " + id);
            string[] spl = Field(record, "spl_db").Split(',');
            string[] phase = Field(record, "phase_degrees").Split(',');
            Require(spl.Length == axis.Length && phase.Length == axis.Length, "Array length " + id);
            int row = 0, bandCount = 0; double sum = 0;
            foreach (string line in File.ReadLines(splPath))
            {
                if (line.StartsWith("*") || string.IsNullOrWhiteSpace(line)) continue;
                string[] p = Regex.Split(line.Trim(), @"\s+");
                Require(row < axis.Length && Number(axis[row]) == Number(p[0])
                    && Number(spl[row]) == Number(p[1]) && Number(phase[row]) == Number(p[2]), "Source mismatch " + id + " row " + row);
                double f = Number(p[0]);
                if (f >= 500 && f <= 2000) { sum += Number(p[1]); bandCount++; }
                row++;
            }
            Require(row == axis.Length && bandCount > 0, "Source row count " + id);
            Match mean = Regex.Match(record, "\"reference_mean_db\":([-0-9.Ee+]+)");
            Require(mean.Success && Math.Abs(Number(mean.Groups[1].Value) - sum / bandCount) < 1e-9, "Reference mean " + id);
            int session = id.StartsWith("old") ? 0 : 1;
            if (!id.Contains("-LR-")) { sums[session] += sum / bandCount; counts[session]++; }
            string rt = File.ReadAllText(rtPath);
            Require(rt.Contains("Measurement: " + name), "RT name " + id);
            MatchCollection rtRows = Regex.Matches(rt, @"(?m)^(?:\d+|full) 1/[^\r\n]+");
            MatchCollection metricRows = Regex.Matches(record, "\"band_hz\":");
            Require(rtRows.Count == 24 && metricRows.Count == 24, "RT rows " + id);
            for (int j = 0; j < rtRows.Count; j++)
            {
                string[] p = Regex.Split(rtRows[j].Value.Trim(), @"\s+");
                int start = metricRows[j].Index;
                int stop = record.IndexOf("}", start);
                string metric = record.Substring(start, stop - start);
                foreach (string pair in new string[] { "c50_db:14", "c80_db:15", "d50_percent:16", "t20_s:4", "t30_s:6" })
                {
                    string[] fields = pair.Split(':');
                    Match value = Regex.Match(metric, "\"" + fields[0] + "\":([-0-9.Ee+]+)");
                    Require(value.Success && Number(value.Groups[1].Value) == Number(p[int.Parse(fields[1], Inv)]), "RT value " + id);
                }
                Require(metric.Contains("\"t60m_s\":null"), "T60M missing convention");
            }
        }
        for (int s = 0; s < 2; s++)
        {
            string key = s == 0 ? "old" : "new";
            Match m = Regex.Match(json, "\"" + key + "\":([-0-9.Ee+]+)");
            Require(counts[s] == 20 && m.Success && Math.Abs(Number(m.Groups[1].Value) - sums[s] / 20) < 1e-9, "Session reference " + key);
        }
        Require(File.ReadAllLines(Path.Combine(output, "measurements.csv")).Length == 51, "Measurement CSV rows");
        Require(File.ReadAllLines(Path.Combine(output, "decay-bands.csv")).Length == 1201, "Decay CSV rows");
        Console.WriteLine("Passed JSON syntax, 50 identities, all SPL/phase samples, RT sample columns, references and CSV row counts.");
    }
}
