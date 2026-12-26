import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import QRCode from 'qrcode';

interface Props {
  value: string;
  size?: number;
  color?: string;
  backgroundColor?: string;
}

export const QrCodeSvg: React.FC<Props> = ({
  value,
  size = 132,
  color = '#0F172A',
  backgroundColor = '#FFFFFF',
}) => {
  const matrix = useMemo(() => {
    try {
      const qr = QRCode.create(value || 'upi://pay?pa=meenakshicommunity@upi', { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const cells: Array<{ x: number; y: number }> = [];
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.modules.get(r, c)) {
            cells.push({ x: c, y: r });
          }
        }
      }
      return { count, cells };
    } catch {
      return { count: 5, cells: [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 4 }, { x: 4, y: 4 }] };
    }
  }, [value]);

  const quiet = 2;
  const total = matrix.count + quiet * 2;

  return (
    <View style={{ backgroundColor, padding: 6, borderRadius: 12, alignSelf: 'center' }}>
      <Svg width={size} height={size} viewBox={`0 0 ${total} ${total}`}>
        <Rect x={0} y={0} width={total} height={total} fill={backgroundColor} />
        {matrix.cells.map((cell, idx) => (
          <Rect
            key={idx}
            x={cell.x + quiet}
            y={cell.y + quiet}
            width={1}
            height={1}
            fill={color}
          />
        ))}
      </Svg>
    </View>
  );
};
