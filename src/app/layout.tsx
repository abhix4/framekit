import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./style.css";
import { Shell } from "../shell";
export const metadata: Metadata = {
  title: { default: "Framekit", template: "%s — Framekit" },
  description: "Explore, tune and copy interactive React components.",
  icons: { icon: "/framekit.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try {document.documentElement.dataset.theme=localStorage.getItem("fk-theme")||"light"}catch{}',
          }}
        />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
