import QRCode from "qrcode";
import { LINKS } from "@/content/launch";
import LaunchBadge from "@/components/LaunchBadge";
import RunawayQr from "@/components/RunawayQr";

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
// screen with a mouse) so they can get Cobble onto their iPhone. On desktop
// the pair is centred: badge on the left, QR on the right. The QR takes no
// height (it hangs centred on the badge's row), so nothing above or below
// moves, and it runs away from the mouse (see RunawayQr). Phones and tablets
// see only the badge, exactly as before.
// `inline`: the badge sits as inline content, as it did inside a plain block
// (the "Get Cobble" section), so that section keeps its exact spacing.
export default function BadgeWithQr({ inline = false }: { inline?: boolean }) {
  if (!LINKS.APP_STORE_URL) return <LaunchBadge live />;
  return (
    <div className={inline ? "relative inline-flex items-center" : "relative flex items-center"}>
      <LaunchBadge live />
      <div className="relative hidden h-0 w-[134px] shrink-0 lg:[@media(hover:hover)_and_(pointer:fine)]:block">
        <div className="absolute top-0 left-6 w-max -translate-y-[55px]">
          <RunawayQr>
            <div className="h-[110px] w-[110px] shrink-0 rounded-[14px] bg-white p-2.5 shadow-[0_4px_14px_rgba(30,8,12,0.25)]">
              <QrSvg value={LINKS.APP_STORE_URL} />
            </div>
            <p className="whitespace-nowrap text-[0.8rem] font-semibold leading-none text-[#f6d5bd]">Scan with your iPhone</p>
          </RunawayQr>
        </div>
      </div>
    </div>
  );
}
