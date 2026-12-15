import BadgeWithQr from "@/components/AppStoreQr";
import { DownloadCta } from "./DownloadCta";
import { getPlatform } from "./platform-server";
import { StickyDownloadBar } from "./StickyDownloadBar";

// Server wrappers: they read the device from the request so the right button
// is in the HTML, and hand the desktop badge + QR (drawn on the server) to the
// client component.

type Props = Omit<React.ComponentProps<typeof DownloadCta>, "initialPlatform" | "desktop">;

export async function Download(props: Props) {
  const platform = await getPlatform();
  return <DownloadCta {...props} initialPlatform={platform} desktop={<BadgeWithQr />} />;
}

// Slim bar pinned to the bottom of phones once the element with the given id
// (the hero) has scrolled away.
export async function StickyDownload({ heroId, className }: { heroId: string; className?: string }) {
  const platform = await getPlatform();
  return <StickyDownloadBar heroId={heroId} className={className} initialPlatform={platform} />;
}
