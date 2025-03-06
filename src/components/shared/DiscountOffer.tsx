import React, { useState, useEffect } from "react";
import { Tag, X } from "lucide-react";
import UpgradeAd from "./UpgradeAd";

function DiscountOffer() {
  const [isVisible, setIsVisible] = useState(false);
  const BACKEND_URL = "http://127.0.0.1:9383";
  const [isDiscountActive, setIsDiscountActive] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isDiscountBoxHidden, setDiscountBoxHidden] = useState(false);

  useEffect(() => {
    const fetchDiscountStatus = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/status/discount`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (response.ok) {
          const data = await response.json();
          setIsDiscountActive(data.is_discount_active);

          if (data.is_discount_active && !isVisible) {
            setDiscountCode(data.discount_code);
            setDiscountAmount(data.discount_amount);
            setIsVisible(true);
          }
        } else {
          console.error("Failed to fetch discount status. Status:", response.status);
        }
      } catch (error) {
        console.error("Error fetching discount status:", error);
      }
    };

    const initialTimeout = setTimeout(() => {
      fetchDiscountStatus();
      // Fetch every 5 minutes (300,000 ms)
      const interval = setInterval(fetchDiscountStatus, 300000);
    
      // Cleanup interval when component unmounts
      return () => clearInterval(interval);
    }, 300000); // 5 minutes delay (300,000 ms)
    
    return () => clearTimeout(initialTimeout);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 max-w-xs w-full animate-slide-up">
      {!isDiscountBoxHidden && (
        <div className="rounded-lg p-4 text-white shadow-lg border border-secondary-border bg-[#000000] bg-opacity-20 backdrop-blur-md opacity-90">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Tag size={20} className="text-gray-400" />
              <span className="font-medium">We have an offer for you!</span>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-400 hover:text-gray-300 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-2 text-sm text-gray-300">
            Use code <span className="text-[#AF89EC] font-medium">"{discountCode}"</span> for {discountAmount}% off on your order!
          </div>

          <div className="mt-1 text-xs text-gray-500">* Applies to all products</div>

          <button
            onClick={() => {
              setDialogOpen(true);
              setDiscountBoxHidden(true);
            }}
            className="mt-3 w-full shad-button_accent text-white py-2 px-4 rounded transition-colors text-sm font-medium"
          >
            Claim Offer!
          </button>
        </div>
      )}

      <UpgradeAd isOpen={isDialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}

export default DiscountOffer;
