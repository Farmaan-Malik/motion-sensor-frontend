import ExpoModulesCore
import CoreMotion

public class MotionSensorsModule: Module {

private let motionManager = CMMotionManager()
private let sensorQueue : OperationQueue = { // this is a queue that we use to store the accelerometer data
  let queue = OperationQueue() 
  queue.maxConcurrentOperationCount = 1 // we only want one operation at a time
  queue.qualityOfService = .userInitiated // we want to prioritize the sensor queue
  return queue
}()

  public func definition() -> ModuleDefinition {
    Name("MotionSensors") // name of the module
    Events("onAccelerometerUpdate") // event to listen to accelerometer updates

    Function("startAccelerometerUpdates"){
      if !self.motionManager.isAccelerometerAvailable || self.motionManager.isAccelerometerActive{ // this checks whether the accelerometer is available on the device
        return
      }
      self.motionManager.accelerometerUpdateInterval = 1.0/50.0 // we want 50 readings per second which means 0.02 seconds between readings

      self.motionManager.startAccelerometerUpdates(to:self.sensorQueue){
        data,error in
      guard error == nil, let data = data else {
          return
        }
        
        let acceleration = data.acceleration
        self.sendEvent("onAccelerometerUpdate",[
          "x":acceleration.x,
          "y":acceleration.y,
          "z":acceleration.z,
          "timestamp":data.timestamp,
        ])
      }
    }

    Function("stopAccelerometerUpdates"){
      if self.motionManager.isAccelerometerActive{
        self.motionManager.stopAccelerometerUpdates()
      }
    }
  }
}
