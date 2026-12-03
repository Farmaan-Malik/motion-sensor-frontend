import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ActivityDropdown from "../components/ActivityDropdown";
import { useMotionScreen } from "../features/motion/useMotionScreen";

const AXIS_RANGE = 2; // g, used to scale the axis bars

export default function Index() {
  const insets = useSafeAreaInsets();
  const {
    isTracking,
    activity,
    isPickerOpen,
    reading,
    magnitude,
    statistics,
    recordedActivity,
    recording,
    canReset,
    needsActivity,
    upload,
    selectActivity,
    setPickerOpen,
    toggleTracking,
    uploadRecording,
    reset,
  } = useMotionScreen();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Motion Sensors</Text>
          <View style={[styles.badge, isTracking ? styles.badgeLive : null]}>
            <View style={[styles.dot, isTracking ? styles.dotLive : null]} />
            <Text
              style={[
                styles.badgeText,
                isTracking ? styles.badgeTextLive : null,
              ]}
            >
              {isTracking ? "Recording" : "Idle"}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <ActivityDropdown
            value={activity}
            onChange={selectActivity}
            isOpen={isPickerOpen}
            onOpenChange={setPickerOpen}
            disabled={isTracking}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Magnitude</Text>
          <View style={styles.magnitudeRow}>
            <Text style={styles.magnitudeValue}>{magnitude.toFixed(3)}</Text>
            <Text style={styles.magnitudeUnit}>g</Text>
          </View>
          <Text style={styles.cardFootnote}>
            {reading
              ? `t = ${reading.timestamp.toFixed(3)}s`
              : "Waiting for readings…"}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Accelerometer</Text>
          <AxisBar label="X" value={reading?.x ?? 0} color="#FF453A" />
          <AxisBar label="Y" value={reading?.y ?? 0} color="#30D158" />
          <AxisBar label="Z" value={reading?.z ?? 0} color="#0A84FF" />
        </View>

        {statistics ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Last Session</Text>
            {recordedActivity ? (
              <StatRow label="Activity" value={recordedActivity.label} />
            ) : null}
            <StatRow label="Readings" value={`${statistics.readingsCount}`} />
            <StatRow
              label="Duration"
              value={`${statistics.timeTaken.toFixed(2)} s`}
            />
            <StatRow
              label="Sampling rate"
              value={`${statistics.samplingFrequency.toFixed(1)} Hz`}
            />
            <StatRow
              label="Avg interval"
              value={`${(statistics.avgInterval * 1000).toFixed(2)} ms`}
            />
            <StatRow
              label="Min interval"
              value={`${(statistics.minInterval * 1000).toFixed(2)} ms`}
            />
            <StatRow
              label="Max interval"
              value={`${(statistics.maxInterval * 1000).toFixed(2)} ms`}
            />

            {recording ? (
              <View style={styles.uploadSection}>
                {upload.state === "success" ? (
                  <View style={styles.uploadResult}>
                    <Text style={styles.uploadSuccessText}>
                      Uploaded · recording #{upload.recordingId}
                    </Text>
                  </View>
                ) : (
                  <>
                    <Pressable
                      accessibilityRole="button"
                      disabled={upload.state === "pending"}
                      onPress={uploadRecording}
                      style={({ pressed }) => [
                        styles.uploadButton,
                        pressed && styles.buttonPressed,
                        upload.state === "pending" &&
                          styles.uploadButtonPending,
                      ]}
                    >
                      {upload.state === "pending" ? (
                        <ActivityIndicator color="#0A84FF" size="small" />
                      ) : null}
                      <Text style={styles.uploadButtonText}>
                        {upload.state === "pending"
                          ? "Uploading…"
                          : upload.state === "error"
                            ? "Retry Upload"
                            : `Upload ${upload.readingsCount} Readings`}
                      </Text>
                    </Pressable>

                    {upload.errorMessage ? (
                      <Text style={styles.uploadErrorText}>
                        {upload.errorMessage}
                      </Text>
                    ) : null}
                  </>
                )}
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.buttonRow}>
          <Pressable
            accessibilityRole="button"
            onPress={toggleTracking}
            style={({ pressed }) => [
              styles.button,
              styles.buttonPrimary,
              isTracking ? styles.buttonStop : styles.buttonStart,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text
              style={[styles.buttonText, isTracking && styles.buttonTextStop]}
            >
              {isTracking ? "Stop Tracking" : "Start Tracking"}
            </Text>
          </Pressable>

          <Pressable
            accessibilityLabel="Reset"
            accessibilityRole="button"
            disabled={!canReset}
            onPress={reset}
            style={({ pressed }) => [
              styles.button,
              styles.buttonReset,
              pressed && styles.buttonPressed,
              !canReset && styles.buttonDisabled,
            ]}
          >
            <Text
              style={[
                styles.buttonText,
                styles.buttonTextReset,
                !canReset && styles.buttonTextDisabled,
              ]}
            >
              Reset
            </Text>
          </Pressable>
        </View>
        {needsActivity ? (
          <Text style={styles.footerHint}>
            Start will ask you to pick an activity
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function AxisBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const ratio = Math.min(Math.abs(value) / AXIS_RANGE, 1);
  return (
    <View style={styles.axisRow}>
      <Text style={styles.axisLabel}>{label}</Text>
      <View style={styles.axisTrack}>
        <View style={styles.axisCenterLine} />
        <View
          style={[
            styles.axisFill,
            {
              backgroundColor: color,
              width: `${ratio * 50}%`,
              left: value >= 0 ? "50%" : undefined,
              right: value < 0 ? "50%" : undefined,
            },
          ]}
        />
      </View>
      <Text style={styles.axisValue}>{value.toFixed(3)}</Text>
    </View>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000",
    flex: 1,
  },
  content: {
    gap: 16,
    paddingHorizontal: 16,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    color: "#FFF",
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  badge: {
    alignItems: "center",
    backgroundColor: "#1C1C1E",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeLive: {
    backgroundColor: "rgba(48,209,88,0.16)",
  },
  dot: {
    backgroundColor: "#636366",
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  dotLive: {
    backgroundColor: "#30D158",
  },
  badgeText: {
    color: "#8E8E93",
    fontSize: 12,
    fontWeight: "600",
  },
  badgeTextLive: {
    color: "#30D158",
  },
  card: {
    backgroundColor: "#121214",
    borderColor: "#1F1F22",
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: {
    color: "#8E8E93",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: "uppercase",
  },
  cardFootnote: {
    color: "#636366",
    fontSize: 12,
    marginTop: 8,
  },
  magnitudeRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 6,
  },
  magnitudeValue: {
    color: "#FFF",
    fontSize: 44,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
    lineHeight: 48,
  },
  magnitudeUnit: {
    color: "#8E8E93",
    fontSize: 16,
    fontWeight: "600",
    paddingBottom: 6,
  },
  axisRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  axisLabel: {
    color: "#8E8E93",
    fontSize: 14,
    fontWeight: "700",
    width: 14,
  },
  axisTrack: {
    backgroundColor: "#1C1C1E",
    borderRadius: 5,
    flex: 1,
    height: 10,
    justifyContent: "center",
    overflow: "hidden",
  },
  axisCenterLine: {
    backgroundColor: "#2C2C2E",
    bottom: 0,
    left: "50%",
    position: "absolute",
    top: 0,
    width: 1,
  },
  axisFill: {
    borderRadius: 5,
    bottom: 0,
    position: "absolute",
    top: 0,
  },
  axisValue: {
    color: "#FFF",
    fontSize: 13,
    fontVariant: ["tabular-nums"],
    textAlign: "right",
    width: 62,
  },
  statRow: {
    borderTopColor: "#1F1F22",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  statLabel: {
    color: "#8E8E93",
    fontSize: 14,
  },
  statValue: {
    color: "#FFF",
    fontSize: 14,
    fontVariant: ["tabular-nums"],
    fontWeight: "600",
  },
  uploadSection: {
    borderTopColor: "#1F1F22",
    borderTopWidth: 1,
    gap: 8,
    paddingTop: 14,
  },
  uploadButton: {
    alignItems: "center",
    backgroundColor: "rgba(10,132,255,0.16)",
    borderColor: "#0A84FF",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: 14,
  },
  uploadButtonPending: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: "#0A84FF",
    fontSize: 15,
    fontWeight: "700",
  },
  uploadResult: {
    alignItems: "center",
    backgroundColor: "rgba(48,209,88,0.14)",
    borderRadius: 14,
    paddingVertical: 14,
  },
  uploadSuccessText: {
    color: "#30D158",
    fontSize: 15,
    fontWeight: "700",
  },
  uploadErrorText: {
    color: "#FF453A",
    fontSize: 13,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    alignItems: "center",
    borderRadius: 16,
    justifyContent: "center",
    paddingVertical: 16,
  },
  buttonPrimary: {
    flex: 1,
  },
  buttonStart: {
    backgroundColor: "#0A84FF",
  },
  buttonReset: {
    backgroundColor: "#1C1C1E",
    borderColor: "#2C2C2E",
    borderWidth: 1,
    paddingHorizontal: 22,
  },
  buttonStop: {
    backgroundColor: "rgba(255,69,58,0.16)",
    borderColor: "#FF453A",
    borderWidth: 1,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    backgroundColor: "#1C1C1E",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "700",
  },
  buttonTextStop: {
    color: "#FF453A",
  },
  buttonTextReset: {
    color: "#8E8E93",
  },
  buttonTextDisabled: {
    color: "#48484A",
  },
  footer: {
    backgroundColor: "rgba(0,0,0,0.9)",
    borderTopColor: "#1F1F22",
    borderTopWidth: 1,
    bottom: 0,
    gap: 8,
    left: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    position: "absolute",
    right: 0,
  },
  footerHint: {
    color: "#636366",
    fontSize: 12,
    textAlign: "center",
  },
});
