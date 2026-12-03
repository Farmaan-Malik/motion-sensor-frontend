import type { AccelerometerReading } from "../../../modules/motion-sensors/src/MotionSensors.types";
import type { AccelerationReading, MotionRecording } from "../../api/motion";
import type { Activity } from "../../constants/activities";

/** The server rejects inf/NaN (allow_inf_nan=False), so drop bad samples. */
export function toPayloadReadings(
  readings: AccelerometerReading[]
): AccelerationReading[] {
  return readings
    .filter(
      (reading) =>
        Number.isFinite(reading.x) &&
        Number.isFinite(reading.y) &&
        Number.isFinite(reading.z) &&
        Number.isFinite(reading.timestamp)
    )
    .map(({ x, y, z, timestamp }) => ({ x, y, z, timestamp }));
}

/**
 * Builds the POST body, or returns null when the batch cannot satisfy the
 * server's schema: it needs at least one reading and a sampling_frequency
 * that is finite and greater than zero (it comes out as Infinity when every
 * reading carries the same timestamp).
 */
export function buildRecording({
  activity,
  device,
  samplingFrequency,
  readings,
}: {
  activity: Activity;
  device: string;
  samplingFrequency: number;
  readings: AccelerometerReading[];
}): MotionRecording | null {
  const payloadReadings = toPayloadReadings(readings);

  if (payloadReadings.length === 0) return null;
  if (!Number.isFinite(samplingFrequency) || samplingFrequency <= 0) {
    return null;
  }

  return {
    activity,
    device,
    sampling_frequency: samplingFrequency,
    readings: payloadReadings,
  };
}
