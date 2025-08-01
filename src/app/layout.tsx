import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Codenames - Jogo Multiplayer",
  description: "Jogue Codenames online com seus amigos!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${inter.variable} antialiased min-h-screen gradient-bg`}
      >
        <div className="min-h-screen flex flex-col">
          <header className="bg-black/20 backdrop-blur-sm border-b border-gray-700">
            <div className="container mx-auto px-4 py-4">
              <h1 className="text-2xl font-bold text-white">🎮 Codenames</h1>
            </div>
          </header>

          <main className="flex-1 container mx-auto px-4 py-8">{children}</main>

          <footer className="bg-black/20 backdrop-blur-sm border-t border-gray-700 py-4">
            <div className="container mx-auto px-4 text-center text-gray-400">
              <p>Feito com ❤️ para diversão</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
