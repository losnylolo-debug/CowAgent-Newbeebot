import React from 'react';
import Svg, {Circle, Ellipse, Path, Rect} from 'react-native-svg';

const AMBER = '#F4BD3A';
const DARK = '#2A1C0C';
const STRIPE = '#FFD75E';

/** The Newbeebot mark: a golden bee tile, drawn as a vector so it stays sharp at any size. */
export function Logo({size}: {size: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={0} y={0} width={64} height={64} rx={16} fill={AMBER} />
      <Ellipse cx={20} cy={23} rx={13} ry={8} fill="#ffffff" opacity={0.9} transform="rotate(-28 20 23)" />
      <Ellipse cx={44} cy={23} rx={13} ry={8} fill="#ffffff" opacity={0.9} transform="rotate(28 44 23)" />
      <Ellipse cx={32} cy={37} rx={15} ry={19} fill={DARK} />
      <Path d="M18 31h28M17 39h30M20 47h24" stroke={STRIPE} strokeWidth={5.5} strokeLinecap="round" />
      <Circle cx={26} cy={28} r={2.4} fill="#ffffff" />
      <Circle cx={38} cy={28} r={2.4} fill="#ffffff" />
      <Path d="M27 17l-4-6M37 17l4-6" stroke={DARK} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}
