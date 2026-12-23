import { getPlatform } from "@/app/_home/platform-server";
import { DownloadControl } from "./DownloadControl";
import { LINKS } from "./facts";
import { Qr } from "./Qr";

type Props = Omit<React.ComponentProps<typeof DownloadControl>, "initialPlatform" | "qr">;

// Server wrapper: reads the device from the request so the right control is
// in the HTML (nothing jumps on hydration) and draws the QR on the server.
export async function Download(props: Props) {
  const platform = await getPlatform();
  return <DownloadControl {...props} initialPlatform={platform} qr={<Qr value={LINKS.appStore} />} />;
}

export async function platformNow() {
  return getPlatform();
}
