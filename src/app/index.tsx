import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AccelerometerReading } from "../../modules/motion-sensors/src/MotionSensors.types";
import MotionSensors from "../../modules/motion-sensors/src/MotionSensorsModule";

export default function Index() {
  const [isTracking, setIsTracking] = useState(false);
  const [stats, setStats] = useState<AccelerometerReading | null>(null);
  const magnitude = stats
  ? Math.sqrt(stats.x ** 2 + stats.y ** 2 + stats.z ** 2)
  : 0;
  const lastUIUpdate = useRef<number>(0);
  const recordReadings = useRef<AccelerometerReading[]>([])
  useEffect(()=>{
    const subscription = MotionSensors.addListener('onAccelerometerUpdate', 
      (reading: AccelerometerReading) => {
        recordReadings.current.push(reading);
        if (reading.timestamp - lastUIUpdate.current >= 0.2) {
          setStats(reading);
          lastUIUpdate.current = reading.timestamp;
        }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  const calculateStatistics = (readings: AccelerometerReading[]) => {
    if (readings.length < 2) return;

    const timeTaken = readings[readings.length - 1].timestamp - readings[0].timestamp;
    const intervalArr: number[] = readings
    .slice(1)
    .map((reading, index) =>
      reading.timestamp - readings[index].timestamp
  );
  const avgInterval = timeTaken / (readings.length - 1);
  const samplingFrequency = 1 / avgInterval;
  const minInterval = Math.min(...intervalArr);
  const maxInterval = Math.max(...intervalArr);
  return {
    timeTaken,
    avgInterval,
    minInterval,
    maxInterval,
    samplingFrequency,
    readingsCount: readings.length,
  }
}

  const handleStartTracking = () => {
    if (isTracking) {
      MotionSensors.stopAccelerometerUpdates();
      setIsTracking(false);
      const statistics = calculateStatistics(recordReadings.current);
      console.log("Statistics", statistics);
      return;
    }
    setIsTracking(true);
    recordReadings.current = [];
    MotionSensors.startAccelerometerUpdates();
  }

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        <Text style={styles.text}>Accelerometer Readings</Text>
        <Text style={styles.text}>x: {stats?.x.toFixed(3)}</Text>
        <Text style={styles.text}>y: {stats?.y.toFixed(3)}</Text>
        <Text style={styles.text}>z: {stats?.z.toFixed(3)}</Text>
        <Text style={styles.text}>timestamp: {stats?.timestamp.toFixed(3)}</Text>
        <Text style={styles.text}>magnitude: {magnitude.toFixed(3)}</Text>
      </View>
      <Pressable
        onPress={handleStartTracking}
        style={[styles.button]}
      >
        <Text>{isTracking ? 'Stop Tracking' : 'Start Tracking'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor:'#000',
  },
  statsContainer: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 5,
  },
  text: {
    color: '#fff',
    fontSize: 20,
    marginBottom: 10,
  },
});
