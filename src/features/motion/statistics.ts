import type { AccelerometerReading } from "../../../modules/motion-sensors/src/MotionSensors.types";

export type Statistics = {
  timeTaken: number;
  avgInterval: number;
  minInterval: number;
  maxInterval: number;
  samplingFrequency: number;
  readingsCount: number;
};

/**
 * Sampling characteristics of a recorded batch. Needs at least two readings,
 * since every value here is derived from the gaps between them.
 */
export function calculateStatistics(
  readings: AccelerometerReading[]
): Statistics | null {
  if (readings.length < 2) return null;

  const timeTaken =
    readings[readings.length - 1].timestamp - readings[0].timestamp;
  const intervals = readings
    .slice(1)
    .map((reading, index) => reading.timestamp - readings[index].timestamp);
  const avgInterval = timeTaken / (readings.length - 1);

  return {
    timeTaken,
    avgInterval,
    minInterval: Math.min(...intervals),
    maxInterval: Math.max(...intervals),
    samplingFrequency: 1 / avgInterval,
    readingsCount: readings.length,
  };
}

export function magnitudeOf(reading: AccelerometerReading | null): number {
  if (!reading) return 0;
  return Math.sqrt(reading.x ** 2 + reading.y ** 2 + reading.z ** 2);
}
