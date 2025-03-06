import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { RocketIcon } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';  
  
const openInBrowser = async (url: string) => {
  try {
      console.log('Opening URL:', url);  
      await invoke('open_url', { url });  
  } catch (err) {
      console.error('Error opening URL:', err);  
  }
};
export default function UpgradeAd({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose} className="fixed inset-0 flex items-center justify-center z-50">
      <DialogContent 
        className="bg-[#111] text-white rounded-2xl shadow-xl border border-secondary-border w-[1000px] max-w-[90vw] overflow-hidden p-6 flex flex-col max-h-[850px] bg-opacity-80 backdrop-blur-md opacity-90"
        style={{ margin: 0 }}  // Remove default margins
      >
        <DialogTitle className="sr-only">Pricing Plans</DialogTitle>
        <div className="relative px-6 py-12 sm:px-12 flex-1 overflow-y-auto">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight">Pay once, use forever</h2>
            <p className="mt-2 text-gray-400">
              Get started with Next-level Optimization - Start your journey today and gain<br />
              that competitive advantage now.
            </p>
          </div>

          {/* Grid Container */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 w-full">
            {/* Basic Plan */}
            <div className="rounded-2xl border border-secondary-border bg-[#111] p-6">
              <h3 className="text-lg font-semibold text-purple-400">Basic</h3>
              <p className="mt-2 text-sm text-gray-400">Get started with basic optimizations</p>
              <div className="mt-6 flex items-baseline">
                <span className="text-4xl font-bold">$0</span>
              </div>
              <Button variant="outline" 
              onClick={onClose} 
              className="mt-6 w-full border-gray-700 bg-transparent text-white hover:bg-secondary-border">
                Continue
              </Button>
              <ul className="mt-8 space-y-4 text-sm">
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  40 Basic optimizations
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Estimated 20% FPS Boost
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Debloat & PC Cleanup Feature
                </li>
              </ul>
            </div>

            {/* Premium Plan */}
            <div className="relative rounded-2xl border border-purple-500 bg-[#111] p-6">
              <div className="absolute -top-5 left-0 right-0 mx-auto w-fit rounded-full shad-button_accent px-4 py-1 text-sm font-medium">
                Popular
              </div>
              <h3 className="text-lg font-semibold text-purple-400">Premium</h3>
              <p className="mt-2 text-sm text-gray-400">Advance in Pc optimization, Unlock 200+ PC Optimizations</p>
              <div className="mt-6 flex items-baseline">
                <span className="text-4xl font-bold">$25.99</span>
              </div>
              <Button className="mt-6 w-full shad-button_accent text-white hover:bg-purple-600"
              onClick={() => openInBrowser("https://elitetweaks.com/pricing")}>
                Get Started
              </Button>
              <ul className="mt-8 space-y-4 text-sm">
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                    150 Optimizations
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                    Estimated 40-50% FPS Boost
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                    Advanced Configurations
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Low Latency & Delay
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Game Settings Config
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Priority Support
                </li>
              </ul>
            </div>

            {/* Enterprise Plan */}
            <div className="rounded-2xl border border-secondary-border bg-[#111] p-6">
              <h3 className="text-lg font-semibold text-purple-400">Exclusive</h3>
              <p className="mt-2 text-sm text-gray-400">
              Unlock AI Specialized  & Untimate Game Mode Featue</p>
              <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-bold">$44.99</span>
              </div>
              <Button variant="outline" className="mt-6 w-full border-gray-700 bg-transparent text-white hover:bg-gray-800"
                onClick={() => openInBrowser("https://elitetweaks.com/pricing")}>
                Upgrade
              </Button>
              <ul className="mt-8 space-y-4 text-sm">
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  250 Advanced Optimizations
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Estimated 60%+ FPS Boost
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Ultimate GameMode Feauture
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  AI Specialized 
                </li>
                <li className="flex items-center text-gray-300">
                  <RocketIcon className="mr-3 h-5 w-5 text-purple-400" />
                  Stabilize Ping & Latency
                </li>
              </ul>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}