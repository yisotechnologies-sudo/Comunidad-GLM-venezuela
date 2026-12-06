import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./globals.css";
import BootstrapClient from "@/components/BootstrapClient";
import Navbar from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Comunidad GLM Venezuela",
    template: "%s · Comunidad GLM Venezuela",
  },
  description:
    "Plataforma comunitaria donde los desarrolladores venezolanos publican proyectos hechos con GLM y validan su archivo GLM.md en GitHub.",
  keywords: ["GLM", "Venezuela", "comunidad", "desarrolladores", "IA", "GitHub", "Z.ai"],
  authors: [{ name: "Comunidad GLM Venezuela" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0F14",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" data-bs-theme="dark" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="d-flex flex-column min-vh-100">
        <BootstrapClient />
        <Navbar />
        <main className="glm-main flex-grow-1">
          <div className="container">{children}</div>
        </main>
        <footer className="glm-footer border-top mt-auto">
          <div className="container py-4 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-body-secondary">
            <span>
              <i className="bi bi-cpu me-1" aria-hidden="true" />
              Comunidad GLM Venezuela — hecho por devs venezolanos con GLM.
            </span>
            <span className="d-flex gap-3">
              <LinkFooter href="/proyectos" text="Proyectos" />
              <LinkFooter href="/#desafios" text="Desafíos" />
              <LinkFooter href="/#glm-md" text="¿Qué es GLM.md?" />
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function LinkFooter({ href, text }: { href: string; text: string }) {
  return (
    <a href={href} className="link-secondary text-decoration-none">
      {text}
    </a>
  );
}
