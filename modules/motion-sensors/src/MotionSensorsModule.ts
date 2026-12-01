import { NativeModule, requireNativeModule } from "expo";
import type { AccelerometerReading } from "./MotionSensors.types";

declare class MotionSensorsModule extends NativeModule<{
  onAccelerometerUpdate: (readings: AccelerometerReading) => void;
}> {
  startAccelerometerUpdates(): void;
  stopAccelerometerUpdates(): void;
}

export default requireNativeModule<MotionSensorsModule>("MotionSensors");
