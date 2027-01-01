import type { ColorValue } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'

/**
 * Two stacked cards. On the same 24px grid and with the same stroke as the Lucide
 * icons next to it in the tab bar.
 */
export function SwipeIcon({ color, size }: { color: ColorValue, size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <G
        transform="translate(2 3)"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M5.28372067,5 L2.00585866,5 C0.897060126,5 0,5.89805351 0,7.00585866 L0,16.9941413 C0,18.1029399 0.898053512,19 2.00585866,19 L11.9941413,19 C13.1029399,19 14,18.1019465 14,16.9941413 L14,16.4704027 L4.93751068,14.042116 C3.86745308,13.7553949 3.23217625,12.656468 3.51915442,11.5854509 L5.28372067,5 Z" />
        <Rect x={4.5732141} y={1.5732141} width={14} height={14} rx={2} transform="rotate(15 11.573214 8.573214)" />
      </G>
    </Svg>
  )
}
