import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SideMenu } from "@/components/side-menu";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <SiteHeader />
        <div className="site-body">
          <SideMenu />
          <div className="main-column">{children}</div>
        </div>
        <footer><strong>アニソンCD売り上げデータ保管庫 復刻版</strong><span>Wayback Machineから復元した資料を掲載しています。リメイク中…</span></footer>
      </body>
    </html>
  );
}
