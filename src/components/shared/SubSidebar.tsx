import React, { useState } from "react";

const SubSidebar = () => {
  const [selectedButton, setSelectedButton] = useState("Tweaks"); // Default selected button

  const buttonData = [
    {
      key: "Tweaks",
      label: "Tweaks",
      icon: "/assets/icons/Performance.svg",
    },
    {
      key: "Debloat",
      label: "Debloat & Clean-up",
      icon: "/assets/icons/debloat.svg",
    },
    {
      key: "Autoruns",
      label: "Autoruns & Features",
      icon: "/assets/icons/autoruns.svg",
    },
    {
      key: "BIOS",
      label: "Hidden BIOS",
      icon: "/assets/icons/bios.svg",
      pro: "/assets/icons/pro.png", // Only for the BIOS button
    },
    {
      key: "Fixes",
      label: "Fixes",
      icon: "/assets/icons/fixes.svg",
    },
    {
      key: "Benchmarks",
      label: "Benchmarks",
      icon: "/assets/icons/benchmarks.svg",
    },
  ];

  return (
    <div>
      <div className="h-80 w-60 ml-4 mt-[40px] rounded-lg flex flex-col py-4">
        <h1 className="mb-1 font-semibold">Optimizations</h1>
        <div className="h-80 w-60 rounded-lg flex flex-col items-center justify-start py-4 px-0 p-2 space-y-3">
          {buttonData.map(({ key, label, icon, pro }) => (
            <button
              key={key}
              className={`flex flex-row gap-4 p-2 items-center justify-start rounded-lg w-full h-10 text-sm focus:outline-none ${
                selectedButton === key
                  ? "bg-gradient-to-r from-[#24232e] via-[#8884d8]/30 to-transparent text-white"
                  : "bg-none text-gray-400"
              }`}
              onClick={() => setSelectedButton(key)}
            >
              <img
                src={icon}
                alt={key}
                className="w-6 h-6"
                style={{
                  filter:
                    selectedButton === key
                      ? "invert(28%) sepia(50%) saturate(4367%) hue-rotate(257deg) brightness(97%) contrast(95%)"
                      : "none",
                }}
              />
              {label}
              {pro && (
                <img
                  src={pro}
                  alt="Pro"
                  className="w-10 h-6 ml-auto mr-4"
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubSidebar;
