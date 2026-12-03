import { useCallback, useEffect, useRef, useState } from "react";
import type { AccelerometerReading } from "../../../modules/motion-sensors/src/MotionSensors.types";
import MotionSensors from "../../../modules/motion-sensors/src/MotionSensorsModule";
import type { MotionRecording } from "../../api/motion";
import { useUploadRecording } from "../../api/useUploadRecording";
import {
  ACTIVITY_OPTIONS,
  type Activity,
  type ActivityOption,
} from "../../constants/activities";
import { getDeviceLabel } from "../../utils/device";
import { buildRecording } from "./payload";
import { calculateStatistics, magnitudeOf, type Statistics } from "./statistics";

/** Seconds between UI updates; readings arrive far faster than this. */
const UI_THROTTLE_SECONDS = 0.2;

export type UploadState = "idle" | "pending" | "error" | "success";

export type MotionScreenModel = {
  isTracking: boolean;
  activity: Activity | null;
  isPickerOpen: boolean;
  /** Latest reading shown in the UI, throttled from the sensor stream. */
  reading: AccelerometerReading | null;
  magnitude: number;
  statistics: Statistics | null;
  /** Labels the data that was recorded, not whatever is currently picked. */
  recordedActivity: ActivityOption | undefined;
  recording: MotionRecording | null;
  canReset: boolean;
  needsActivity: boolean;
  upload: {
    state: UploadState;
    recordingId: string | number | null;
    errorMessage: string | null;
    readingsCount: number;
  };
  selectActivity: (activity: Activity) => void;
  setPickerOpen: (isOpen: boolean) => void;
  toggleTracking: () => void;
  uploadRecording: () => void;
  reset: () => void;
};

/**
 * View model for the motion screen: owns the sensor subscription, the recorded
 * batch, the derived statistics and the upload. The screen only renders what
 * this returns.
 */
export function useMotionScreen(): MotionScreenModel {
  const [isTracking, setIsTracking] = useState(false);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [reading, setReading] = useState<AccelerometerReading | null>(null);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  // Snapshot taken when tracking stops, so changing the activity afterwards
  // cannot relabel data that was already recorded.
  const [recording, setRecording] = useState<MotionRecording | null>(null);

  const upload = useUploadRecording();
  // `mutate` and `reset` are bound once by the mutation observer, so they are
  // stable deps; the result object around them is recreated every render.
  const { mutate: uploadMutate, reset: uploadReset } = upload;

  const recordedReadings = useRef<AccelerometerReading[]>([]);
  const lastUIUpdate = useRef<number>(0);

  useEffect(() => {
    const subscription = MotionSensors.addListener(
      "onAccelerometerUpdate",
      (next: AccelerometerReading) => {
        recordedReadings.current.push(next);
        if (next.timestamp - lastUIUpdate.current >= UI_THROTTLE_SECONDS) {
          setReading(next);
          lastUIUpdate.current = next.timestamp;
        }
      }
    );
    return () => {
      subscription.remove();
      // Leaving the screen must not leave the sensor running.
      MotionSensors.stopAccelerometerUpdates();
    };
  }, []);

  const startTracking = useCallback(() => {
    recordedReadings.current = [];
    setStatistics(null);
    setRecording(null);
    uploadReset();
    setIsTracking(true);
    MotionSensors.startAccelerometerUpdates();
  }, [uploadReset]);

  const stopTracking = useCallback(() => {
    MotionSensors.stopAccelerometerUpdates();
    setIsTracking(false);

    const readings = recordedReadings.current;
    const result = calculateStatistics(readings);
    setStatistics(result);

    if (!activity || !result) return;
    setRecording(
      buildRecording({
        activity,
        device: getDeviceLabel(),
        samplingFrequency: result.samplingFrequency,
        readings,
      })
    );
  }, [activity]);

  const toggleTracking = useCallback(() => {
    if (isTracking) {
      stopTracking();
      return;
    }
    // Nothing to label the data with yet — ask before recording.
    if (!activity) {
      setIsPickerOpen(true);
      return;
    }
    startTracking();
  }, [activity, isTracking, startTracking, stopTracking]);

  const uploadRecording = useCallback(() => {
    if (!recording || upload.isPending) return;
    uploadMutate(recording);
  }, [recording, upload.isPending, uploadMutate]);

  const reset = useCallback(() => {
    if (isTracking) {
      MotionSensors.stopAccelerometerUpdates();
      setIsTracking(false);
    }
    recordedReadings.current = [];
    lastUIUpdate.current = 0;
    setReading(null);
    setStatistics(null);
    setRecording(null);
    setActivity(null);
    uploadReset();
  }, [isTracking, uploadReset]);

  const uploadState: UploadState = upload.isPending
    ? "pending"
    : upload.isError
      ? "error"
      : upload.isSuccess
        ? "success"
        : "idle";

  return {
    isTracking,
    activity,
    isPickerOpen,
    reading,
    magnitude: magnitudeOf(reading),
    statistics,
    recordedActivity: ACTIVITY_OPTIONS.find(
      (option) => option.value === recording?.activity
    ),
    recording,
    canReset:
      isTracking || !!reading || !!statistics || !!activity || !!recording,
    needsActivity: !isTracking && !activity,
    upload: {
      state: uploadState,
      recordingId: upload.data?.data.recording_id ?? null,
      errorMessage: upload.error?.message ?? null,
      readingsCount: recording?.readings.length ?? 0,
    },
    selectActivity: setActivity,
    setPickerOpen: setIsPickerOpen,
    toggleTracking,
    uploadRecording,
    reset,
  };
}
