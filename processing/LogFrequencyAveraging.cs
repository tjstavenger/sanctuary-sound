using System;

public static class LogFrequencyAveraging
{
    static bool Finite(double value)
    {
        return !double.IsNaN(value) && !double.IsInfinity(value);
    }

    static void Validate(double[] axis, double low, double high, double reference, double minimumFrequencyHz)
    {
        if (axis == null || axis.Length < 2 || !Finite(low) || !Finite(high) ||
            !Finite(reference) || !Finite(minimumFrequencyHz) || low <= 0 ||
            high <= low || minimumFrequencyHz < 0)
            throw new ArgumentException("Invalid frequency-average input.");
        for (int i = 0; i < axis.Length; i++)
            if (!Finite(axis[i]) || axis[i] <= 0 || (i > 0 && axis[i] <= axis[i - 1]))
                throw new ArgumentException("Invalid frequency grid.");
    }

    static double Boundary(double[] axis, int index, bool right)
    {
        if (right)
            return index == axis.Length - 1 ? axis[index] : Math.Sqrt(axis[index] * axis[index + 1]);
        return index == 0 ? axis[index] : Math.Sqrt(axis[index - 1] * axis[index]);
    }

    static double EffectiveLow(double[] axis, double low, double minimumFrequencyHz)
    {
        return Math.Max(Math.Max(low, axis[0]), minimumFrequencyHz);
    }

    static double EffectiveHigh(double[] axis, double high)
    {
        return Math.Min(high, axis[axis.Length - 1]);
    }

    public static double? Mean(double[] axis, double[] db, double low, double high,
        double reference, double minimumFrequencyHz)
    {
        Validate(axis, low, high, reference, minimumFrequencyHz);
        if (db == null || db.Length != axis.Length)
            throw new ArgumentException("Frequency and value grids differ.");

        double lo = EffectiveLow(axis, low, minimumFrequencyHz);
        double hi = EffectiveHigh(axis, high);
        if (hi <= lo) return null;

        double power = 0, width = 0;
        for (int i = 0; i < axis.Length; i++)
        {
            double left = Math.Max(Boundary(axis, i, false), lo);
            double right = Math.Min(Boundary(axis, i, true), hi);
            if (right <= left) continue;

            if (double.IsNaN(db[i]) || double.IsPositiveInfinity(db[i])) return null;
            double weight = Math.Log(right / left);
            if (!double.IsNegativeInfinity(db[i]))
                power += weight * Math.Pow(10, (db[i] - reference) / 10);
            width += weight;
        }

        return power > 0 && width > 0 && Finite(power)
            ? (double?)(10 * Math.Log10(power / width))
            : null;
    }

    public static int SampleCount(double[] axis, double low, double high, double minimumFrequencyHz)
    {
        Validate(axis, low, high, 0, minimumFrequencyHz);
        double lo = EffectiveLow(axis, low, minimumFrequencyHz);
        double hi = EffectiveHigh(axis, high);
        if (hi <= lo) return 0;

        int count = 0;
        for (int i = 0; i < axis.Length; i++)
            if (Math.Min(Boundary(axis, i, true), hi) > Math.Max(Boundary(axis, i, false), lo))
                count++;
        return count;
    }
}
