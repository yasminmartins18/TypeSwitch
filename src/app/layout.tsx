import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PwaRegister } from "@/components/PwaRegister";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: false,
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TypeSwitch — uma letra muda tudo",
    template: "%s · TypeSwitch",
  },
  description:
    "Desafios diários de transformação de palavras em português brasileiro. Troque uma letra por vez, encontre o caminho e supere o seu melhor.",
  applicationName: "TypeSwitch",
  manifest: "/manifest.webmanifest",
  keywords: [
    "jogo de palavras",
    "desafio diário",
    "word ladder",
    "português",
    "TypeSwitch",
    "quebra-cabeça",
  ],
  authors: [{ name: "TypeSwitch" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "TypeSwitch",
    title: "TypeSwitch — uma letra muda tudo",
    description:
      "Um desafio de palavras por dia. Troque uma letra, mude o caminho, descubra o destino.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TypeSwitch — uma letra muda tudo",
    description: "Desafios diários de transformação de palavras em português.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "TypeSwitch",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#131118" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem("ts-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light";if(localStorage.getItem("ts-reduced-motion")==="true"){document.documentElement.classList.add("reduce-motion");}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <ThemeProvider>
          <Header />
          <div id="conteudo">{children}</div>
          <Footer />
          <PwaRegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
