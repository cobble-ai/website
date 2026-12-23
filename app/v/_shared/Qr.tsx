import QRCode from "qrcode";

// QR code drawn as one SVG path on the server. Dark modules use currentColor,
// so the tile behind it decides the light squares (WEB7: bone, never white glare).
export function Qr({ value, label = "QR code for Cobble on the App Store" }: { value: string; label?: string }) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg viewBox={`-1 -1 ${size + 2} ${size + 2}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <path d={d} fill="currentColor" />
    </svg>
  );
}
