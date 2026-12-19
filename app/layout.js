import "./globals.css";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import { PlannerProvider } from "@/context/PlannerContext";
import Navbar from "@/components/Navbar";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });

export const metadata = {
  title: "SyllabusSprint: AI study planner",
  description: "Turn your syllabus and exam date into a day-by-day study schedule.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen font-body antialiased">
        <PlannerProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:pt-12">{children}</main>
        </PlannerProvider>
      </body>
    </html>
  );
}
