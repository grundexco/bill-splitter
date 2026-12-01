import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import SiteHeader from "./SiteHeader";

export const metadata: Metadata = {
  title: "Bill Splitter",
  description: "Split a bill and tip evenly between friends, and keep a history of your splits.",
};

// Runs before the page paints: use the saved choice, otherwise follow the
// computer's light/dark setting (and keep following it until the user picks one).
const themeScript = `(function () {
  var media = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    document.documentElement.dataset.theme = saved || (media.matches ? "dark" : "light");
  }
  apply();
  media.addEventListener("change", function () {
    try { if (localStorage.getItem("theme")) return; } catch (e) {}
    apply();
  });
})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme is set by the script before React loads, so the server's HTML
    // won't match exactly. This flag tells React that difference is expected.
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <div className="shell">
          <SiteHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
