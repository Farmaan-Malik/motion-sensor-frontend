import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ACTIVITY_OPTIONS,
  type Activity,
  type ActivityOption,
} from "../constants/activities";

type Props = {
  value: Activity | null;
  onChange: (value: Activity) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  disabled?: boolean;
};

export default function ActivityDropdown({
  value,
  onChange,
  isOpen,
  onOpenChange,
  disabled,
}: Props) {
  const selected = ACTIVITY_OPTIONS.find((option) => option.value === value);

  const handleSelect = (option: ActivityOption) => {
    onChange(option.value);
    onOpenChange(false);
  };

  return (
    <View>
      <Text style={styles.label}>Activity</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen, disabled: !!disabled }}
        disabled={disabled}
        onPress={() => onOpenChange(true)}
        style={({ pressed }) => [
          styles.trigger,
          pressed && styles.triggerPressed,
          disabled && styles.triggerDisabled,
        ]}
      >
        <Text style={[styles.triggerText, !selected && styles.placeholder]}>
          {selected ? selected.label : "Select an activity"}
        </Text>
        <Text style={styles.chevron}>{isOpen ? "▴" : "▾"}</Text>
      </Pressable>

      {disabled ? (
        <Text style={styles.hint}>Stop tracking to change the activity</Text>
      ) : null}

      <Modal
        animationType="fade"
        transparent
        visible={isOpen}
        onRequestClose={() => onOpenChange(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => onOpenChange(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Activity</Text>

            <ScrollView bounces={false}>
              {ACTIVITY_OPTIONS.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => handleSelect(option)}
                    style={({ pressed }) => [
                      styles.option,
                      isSelected && styles.optionSelected,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <View style={styles.optionTextGroup}>
                      <Text
                        style={[
                          styles.optionLabel,
                          isSelected && styles.optionLabelSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text style={styles.optionValue}>{option.value}</Text>
                    </View>
                    {isSelected ? <Text style={styles.check}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: "#8E8E93",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  trigger: {
    alignItems: "center",
    backgroundColor: "#1C1C1E",
    borderColor: "#2C2C2E",
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  triggerPressed: {
    backgroundColor: "#2C2C2E",
  },
  triggerDisabled: {
    opacity: 0.45,
  },
  triggerText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  placeholder: {
    color: "#636366",
    fontWeight: "400",
  },
  chevron: {
    color: "#8E8E93",
    fontSize: 14,
  },
  hint: {
    color: "#636366",
    fontSize: 12,
    marginTop: 6,
  },
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.6)",
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#1C1C1E",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "70%",
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  sheetHandle: {
    alignSelf: "center",
    backgroundColor: "#48484A",
    borderRadius: 3,
    height: 5,
    marginBottom: 14,
    width: 40,
  },
  sheetTitle: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  option: {
    alignItems: "center",
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionSelected: {
    backgroundColor: "rgba(10,132,255,0.16)",
  },
  optionPressed: {
    backgroundColor: "#2C2C2E",
  },
  optionTextGroup: {
    gap: 2,
  },
  optionLabel: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  optionLabelSelected: {
    color: "#0A84FF",
  },
  optionValue: {
    color: "#636366",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  check: {
    color: "#0A84FF",
    fontSize: 18,
    fontWeight: "700",
  },
});
