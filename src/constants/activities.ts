export const Activity = {
  WALKING: "walking",
  RUNNING: "running",
  STATIONARY: "stationary",
  STAIRS_UP: "stairs_up",
  STAIRS_DOWN: "stairs_down",
} as const;

// Intentional: one name for both the value object and the union type, so
// `Activity.WALKING` and `activity: Activity` both work, as with an enum.
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type Activity = (typeof Activity)[keyof typeof Activity];

export type ActivityOption = {
  value: Activity;
  label: string;
  sf: string;
  md: string;
};

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { value: Activity.WALKING, label: "Walking", sf: "figure.walk", md: "walk" },
  { value: Activity.RUNNING, label: "Running", sf: "figure.run", md: "run" },
  {
    value: Activity.STATIONARY,
    label: "Stationary",
    sf: "figure.stand",
    md: "human_handsdown",
  },
  {
    value: Activity.STAIRS_UP,
    label: "Stairs Up",
    sf: "figure.stairs",
    md: "stairs_up",
  },
  {
    value: Activity.STAIRS_DOWN,
    label: "Stairs Down",
    sf: "figure.stairs",
    md: "stairs_down",
  },
];
