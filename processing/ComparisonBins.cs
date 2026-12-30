using System;

public sealed class SanctuaryComparisonBins
{
    private readonly double[] axis;
    public double[] LowerEdges { get; private set; }
    public double[] UpperEdges { get; private set; }
    public int[] SampleCounts { get; private set; }
    public double[] Centers { get; private set; }
    public double LowHz { get; private set; }
    public double HighHz { get; private set; }

    public SanctuaryComparisonBins(double[] frequency, int count, double minimumFrequencyHz)
    {
        if (frequency == null || frequency.Length < 2 || count < 1 ||
            double.IsNaN(minimumFrequencyHz) || double.IsInfinity(minimumFrequencyHz) ||
            minimumFrequencyHz <= 0)
            throw new ArgumentException("Invalid frequency grid.");
        axis = (double[])frequency.Clone();
        for (int i = 0; i < axis.Length; i++)
            if (double.IsNaN(axis[i]) || double.IsInfinity(axis[i]) || axis[i] <= 0 ||
                (i > 0 && axis[i] <= axis[i - 1]))
                throw new ArgumentException("Invalid frequency grid.");
        LowHz = Math.Max(axis[0], minimumFrequencyHz);
        HighHz = axis[axis.Length - 1];
        if (HighHz <= LowHz) throw new ArgumentException("Frequency grid does not cover the requested range.");

        LowerEdges = new double[count];
        UpperEdges = new double[count];
        SampleCounts = new int[count];
        Centers = new double[count];
        for (int i = 0; i < count; i++)
        {
            LowerEdges[i] = LowHz * Math.Pow(HighHz / LowHz, (double)i / count);
            UpperEdges[i] = LowHz * Math.Pow(HighHz / LowHz, (double)(i + 1) / count);
            Centers[i] = LowHz * Math.Pow(HighHz / LowHz, (i + 0.5) / count);
            SampleCounts[i] = LogFrequencyAveraging.SampleCount(axis, LowerEdges[i], UpperEdges[i], LowHz);
            if (SampleCounts[i] == 0) throw new ArgumentException("Empty frequency bin.");
        }
    }

    public double[] Average(double[] spl, double reference)
    {
        if (spl == null || spl.Length != axis.Length)
            throw new ArgumentException("SPL grid length mismatch.");
        double[] result = new double[Centers.Length];
        for (int i = 0; i < result.Length; i++)
        {
            double? mean = LogFrequencyAveraging.Mean(axis, spl, LowerEdges[i], UpperEdges[i], reference, LowHz);
            if (!mean.HasValue) throw new ArgumentException("Missing frequency-bin data.");
            result[i] = mean.Value;
        }
        return result;
    }
}
