using System;

public sealed class SanctuaryComparisonBins
{
    private readonly int[] edges;
    public double[] Centers { get; private set; }

    public SanctuaryComparisonBins(double[] frequency, int count)
    {
        if (frequency == null || frequency.Length < count || count < 1)
            throw new ArgumentException("Invalid frequency grid.");
        edges = new int[count + 1];
        Centers = new double[count];
        double low = frequency[0], high = frequency[frequency.Length - 1];
        int index = 0;
        for (int i = 0; i <= count; i++)
        {
            double edge = low * Math.Pow(high / low, (double)i / count);
            while (index < frequency.Length && frequency[index] < edge) index++;
            edges[i] = index;
            if (i < count) Centers[i] = low * Math.Pow(high / low, (i + 0.5) / count);
        }
        edges[count] = frequency.Length;
        for (int i = 0; i < count; i++)
            if (edges[i + 1] <= edges[i]) throw new ArgumentException("Empty frequency bin.");
    }

    public double[] Average(double[] spl, double reference)
    {
        if (spl == null || spl.Length != edges[edges.Length - 1])
            throw new ArgumentException("SPL grid length mismatch.");
        double[] result = new double[Centers.Length];
        for (int i = 0; i < result.Length; i++)
        {
            double sum = 0;
            for (int j = edges[i]; j < edges[i + 1]; j++) sum += spl[j];
            result[i] = sum / (edges[i + 1] - edges[i]) - reference;
        }
        return result;
    }
}
