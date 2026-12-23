import { StyleSheet } from "react-native";
import Svg, { Line } from "react-native-svg";

import { colors } from "@/constants/theme";

// drawn on a 400×860 canvas that scales to cover any screen; content sits over the middle
const W = 400;
const H = 860;

// gold lines cutting each corner, brightest nearest the corner
const cornerGaps = [100, 140, 180, 220];
const cornerOpacity = [0.9, 0.65, 0.4, 0.2];
const corners = {
  topLeft: (g: number) => ({ x1: g, y1: 0, x2: 0, y2: g }),
  topRight: (g: number) => ({ x1: W - g, y1: 0, x2: W, y2: g }),
  bottomLeft: (g: number) => ({ x1: 0, y1: H - g, x2: g, y2: H }),
  bottomRight: (g: number) => ({ x1: W - g, y1: H, x2: W, y2: H - g }),
};

// faint lines forming a wide X that crosses the gold ones and passes under the card
const crossings = [
  { x1: 0, y1: 620, x2: W, y2: 220 },
  { x1: 0, y1: 690, x2: W, y2: 290 },
  { x1: 0, y1: 240, x2: W, y2: 640 },
  { x1: 0, y1: 170, x2: W, y2: 570 },
];

export function LineBackdrop() {
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      pointerEvents="none"
    >
      {Object.entries(corners).flatMap(([corner, line]) =>
        cornerGaps.map((gap, i) => (
          <Line
            key={`${corner}-${gap}`}
            {...line(gap)}
            stroke={colors.accent}
            strokeOpacity={cornerOpacity[i]}
            strokeWidth={1.5}
          />
        )),
      )}
      {crossings.map((line) => (
        <Line
          key={`x-${line.y1}`}
          {...line}
          stroke={colors.text}
          strokeOpacity={0.15}
          strokeWidth={1}
        />
      ))}
    </Svg>
  );
}
