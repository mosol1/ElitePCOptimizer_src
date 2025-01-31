import React, { useState } from "react";
import { Star } from 'lucide-react';

interface StarRatingProps {
  initialRating?: number; // Make initialRating optional
  initialRatingCount?: number;
  valueId: string;
  onRatingSubmit: (valueId: string, rating: number) => void;
}

const StarRating: React.FC<StarRatingProps> = React.memo(({
  initialRating = 0, // Default to 0 if initialRating is undefined
  initialRatingCount = 0,
  valueId,
  onRatingSubmit,
}) => {
  const [rating, setRating] = useState<number>(initialRating);
  const [ratingCount, setRatingCount] = useState<number>(initialRatingCount);
  const [hover, setHover] = useState<number>(0);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  const canRate = true; // Assuming premium check is handled in the parent component

  const handleRatingClick = (selectedRating: number, event: React.MouseEvent): void => {
    event.stopPropagation();
    if (!canRate) return;

    const newRatingCount = ratingCount + 1;
    const newRating = (rating * ratingCount + selectedRating) / newRatingCount;

    setRating(newRating);
    setRatingCount(newRatingCount);
    onRatingSubmit(valueId, selectedRating);
    setShowTooltip(false);
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center space-x-1 cursor-pointer">
        <Star
          size={16}
          className={`${
            rating >= 1 ? "fill-yellow-400 text-yellow-400" : "text-gray-400"
          }`}
        />
        <span className="text-xs text-gray-400">{rating.toFixed(1)}</span>
      </div>

      {showTooltip && canRate && (
        <div
          className="absolute bottom-full left-1/2 transform -translate-x-[1px] translate-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-black rounded-lg p-3 shadow-lg">
            <p className="text-white text-sm mb-2">How do you rate this?</p>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={20}
                  className={`cursor-pointer ${
                    hover >= star || rating >= star
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-400"
                  }`}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  onClick={(e) => handleRatingClick(star, e)}
                />
              ))}
            </div>
            <p className="text-xs text-gray-300 mt-2"></p>
          </div>
        </div>
      )}
    </div>
  );
});

export default StarRating;