import "bootstrap/dist/css/bootstrap.min.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import AppLoader from "@/components/AppLoader/AppLoader";
import BgChanger from "@/components/BgChanger";
import BootstrapClient from "@/components/BootstrapClient";
import FooterToggle from "@/components/FooterToggle";
import Loader from "@/components/Loader/Loader";
import NavbarToggle from "@/layouts/components/NavbarToggle";
import ReduxProvider from "@/components/ReduxProvider";
import ToastContainers from "@/components/ToastContainers";
import SessionWatcher from "@/components/SessionWatcher";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "../../public/fonts/PlusJakartaSans-VariableFont_wght.ttf",
  variable: "--font-plus-jakarta-sans",
  weight: "100 900", // full variable weight range
  style: "normal",
});

export const metadata: Metadata = {
  title: "RTMES",
  description: "Created by DGME",
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className}>
        <ReduxProvider>
          <Suspense fallback={<Loader variant="page" />}>
            <BgChanger />
            <NavbarToggle />
          </Suspense>
          <main className="p-2">{children}</main>
          <Suspense fallback={<Loader variant="page" />}>
            <FooterToggle />
          </Suspense>
        </ReduxProvider>
        <BootstrapClient />
        <ToastContainers />
        <AppLoader />
        <SessionWatcher />
      </body>
    </html>
  );
}
