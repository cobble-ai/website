import QRCode from "qrcode";
import { LINKS } from "@/content/launch";
import LaunchBadge from "@/components/LaunchBadge";

// A QR code drawn as one SVG path, made locally when the page renders.
// No third-party QR service. Dark modules on a white tile, so it scans.
function QrSvg({ value }: { value: string }) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x]) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="QR code for Cobble on the App Store"
      shapeRendering="crispEdges"
      className="block h-full w-full"
    >
      <path d={d} fill="#2a0d11" />
    </svg>
  );
}

// The App Store badge, plus a QR code beside it for desktop visitors (wide
// screen with a mouse) so they can get Cobble onto their iPhone. Phones and
// tablets see only the badge, exactly as before. The QR sits out of the flow,
// so the badge stays centred and nothing on the page moves.
// `inline`: the badge sits as inline content, as it did inside a plain block
// (the "Get Cobble" section), so that section keeps its exact spacing.
export default function BadgeWithQr({ inline = false }: { inline?: boolean }) {
  if (!LINKS.APP_STORE_URL) return <LaunchBadge live />;
  return (
    <div className={inline ? "relative" : "relative flex"}>
      <LaunchBadge live />
      <div className="absolute top-1/2 left-full ml-6 hidden w-max -translate-y-[55px] flex-col items-center gap-1.5 lg:[@media(hover:hover)_and_(pointer:fine)]:flex">
        <div className="h-[110px] w-[110px] shrink-0 rounded-[14px] bg-white p-2.5 shadow-[0_4px_14px_rgba(30,8,12,0.25)]">
          <QrSvg value={LINKS.APP_STORE_URL} />
        </div>
        <p className="whitespace-nowrap text-[0.8rem] font-semibold leading-none text-[#f6d5bd]">Scan with your iPhone</p>
      </div>
    </div>
  );
}
