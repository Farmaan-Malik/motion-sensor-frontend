import { NativeModule, registerWebModule } from "expo";

class MotionSensorsModule extends NativeModule<{}> {}

export default registerWebModule(MotionSensorsModule, "MotionSensors");
