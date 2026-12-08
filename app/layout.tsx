import type { Metadata } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "./globals.css";
import { AppProvider } from "@/components/app-provider";
import { LearnerLanguage } from "@/components/learner-language";
import { Shell } from "@/components/shell";
export const metadata: Metadata = {
  title: "Cantonese Learning",
  description:
    "Learn and practise Cantonese with workshop lessons, vocabulary review, and speaking feedback.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LearnerLanguage>
          <AppProvider>
            <Shell>{children}</Shell>
          </AppProvider>
        </LearnerLanguage>
      </body>
    </html>
  );
}
