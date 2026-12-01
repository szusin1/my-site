/**
 * The fonts available to your theme (src/theme.ts picks the pairing).
 * All are loaded self-hosted by Next.js: no layout shift, no CDN calls.
 */
import { Fraunces, Inter, Lora, Nunito, Space_Grotesk } from "next/font/google";

export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
export const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
export const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
export const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

export const fontVariables = [
  inter.variable,
  fraunces.variable,
  spaceGrotesk.variable,
  lora.variable,
  nunito.variable,
].join(" ");
