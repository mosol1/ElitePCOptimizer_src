import AuthLayout from './_auth/AuthLayout';
import SigninForm from './_auth/forms/SigninForm';
import SignupForm from './_auth/forms/SignupForm';
import { Home } from './_root/pages';
import { useEffect } from "react";
import './globals.css';
import { Route, Routes, useLocation } from 'react-router-dom';
import LandingPageLayout from './_landing/LandingPageLayout';
import RootLayout from './_root/RootLayout';
import PageWrapper from './components/PageWrapper';
import { AnimatePresence } from 'framer-motion';
import WarningPage from './_Preopen/WarningPage';
import CreateRestoreBackup from './_Preopen/CreateRestoreBackup';
import Tweaks from "./_root/pages/Tweaks/Tweaks";
import TweaksLayout from "./_root/TweaksLayout";
import { ScrollArea } from "@/components/ui/scroll-area";
import "@radix-ui/themes/styles.css";
import { Toaster } from "@/components/ui/toaster"
import GameMode from './_root/pages/GameMode/GameMode';
import GamemodeLayout from './_root/GamemodeLayout';
import Backup from './_root/pages/Backup';
import BackupLayout from './_root/BackupLayout';
import DiscountOffer from './components/shared/DiscountOffer';
import Debloat from './_root/pages/Tweaks/Debloat';
import Fixes from './_root/pages/Tweaks/Fixes';
import Loader from './_Preopen/loader';
import GameMode_Launch from './_root/pages/GameMode/GameMode_Launch';

const App = () => {
  const location = useLocation();

  // Prevent right-click context menu globally
  useEffect(() => {
    const handleContextMenu = (event) => {
      event.preventDefault();
    };

    window.addEventListener("contextmenu", handleContextMenu);
    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, []);

  // Paths where DiscountOffer should NOT be shown
  const hiddenDiscountPaths = [
    '/',
    '/landing',
    '/sign-in',
    '/sign-up',
    '/warning',
    '/CreateRestoreBackup'
  ];

  const showDiscountOffer = !hiddenDiscountPaths.includes(location.pathname);

  return (
    <ScrollArea type="always" className="h-screen w-screen">
      <main className="flex h-full overflow-hidden">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Default Landing Page Layout for / */}
            <Route
              path="/"
              element={
                <PageWrapper>
                  <Loader />
                </PageWrapper>
              }
            />

            <Route
              path="/landing"
              element={
                <PageWrapper>
                  <LandingPageLayout />
                </PageWrapper>
              }
            />

            {/* Public routes */}
            <Route element={<AuthLayout />}>
              <Route
                path="/sign-in"
                element={
                  <PageWrapper>
                    <SigninForm />
                  </PageWrapper>
                }
              />
              <Route
                path="/sign-up"
                element={
                  <PageWrapper>
                    <SignupForm />
                  </PageWrapper>
                }
              />
            </Route>

            <Route
              path="/warning"
              element={
                <PageWrapper>
                  <WarningPage />
                </PageWrapper>
              }
            />

            <Route
              path="/CreateRestoreBackup"
              element={
                <PageWrapper>
                  <CreateRestoreBackup />
                </PageWrapper>
              }
            />

            {/* Private routes */}
            <Route path="/Dashboard" element={<RootLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <Home />
                  </PageWrapper>
                }
              />
            </Route>
            
            {/* Tweaks Category*/}
            <Route path="/Tweaks" element={<TweaksLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <Tweaks />
                  </PageWrapper>
                }
              />
            </Route>

            <Route path="/Tweaks/Debloat" element={<TweaksLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <Debloat />
                  </PageWrapper>
                }
              />
            </Route>

            <Route path="/Tweaks/Fixes" element={<TweaksLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <Fixes />
                  </PageWrapper>
                }
              />
            </Route>

            <Route path="/backup" element={<BackupLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <Backup />
                  </PageWrapper>
                }
              />
            </Route>

            <Route path="/gamemode" element={<GamemodeLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <GameMode />
                  </PageWrapper>
                }
              />
            </Route>

            <Route path="/gamemode/launch" element={<GamemodeLayout />}>
              <Route
                index
                element={
                  <PageWrapper>
                    <GameMode_Launch />
                  </PageWrapper>
                }
              />
            </Route>

          </Routes>
        </AnimatePresence>
                
        {/* Global Toaster component */}
        <Toaster />

        {/* Conditionally show DiscountOffer */}
        {showDiscountOffer && <DiscountOffer />}
      </main>
    </ScrollArea>
  );
};

export default App;
