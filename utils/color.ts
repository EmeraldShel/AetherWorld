export const getContrastColor = (hex: string | undefined): string => {
  if (!hex) return '#ffffff';

  // Remove # if present
  const cleanHex = hex.replace('#', '');

  const r = parseInt(cleanHex.substr(0, 2), 16);
  const g = parseInt(cleanHex.substr(2, 2), 16);
  const b = parseInt(cleanHex.substr(4, 2), 16);

  // Calculate luminance (YIQ)
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;

  // Return black for bright colors, white for dark colors
  return yiq >= 128 ? '#000000' : '#ffffff';
};

export const adjustBrightness = (hex: string, percent: number): string => {
    let num = parseInt(hex.replace("#", ""), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) + amt,
    G = (num >> 8 & 0x00FF) + amt,
    B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 + (G<255?G<1?0:G:255)*0x100 + (B<255?B<1?0:B:255)).toString(16).slice(1);
};

// Ensures a color is bright enough to be read on a dark background
export const getReadableTextColor = (hex: string | undefined): string => {
  if (!hex) return '#ffffff';

  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substr(0, 2), 16);
  const g = parseInt(cleanHex.substr(2, 2), 16);
  const b = parseInt(cleanHex.substr(4, 2), 16);

  // Calculate perceptional lightness (0-255 roughly)
  const max = Math.max(r, g, b);

  // If it's too dark (e.g., dark green #006400), force it brighter
  // Threshold of 180 ensures good visibility on dark slate/black
  if (max < 180) {
     // Naive brightening approach: blend with white
     // Or just return a standard bright cyan/white if the color is hopeless
     return adjustBrightness(hex, 100);
  }
  return hex;
};