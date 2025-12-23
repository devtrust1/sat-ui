import React from 'react';
import { Star, StarHalf } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  layout?: 'row' | 'column';
}

const StarRating: React.FC<StarRatingProps> = ({ rating, layout = 'row' }) => {
  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="h-6 w-6 fill-yellow-300 text-yellow-300 drop-shadow-sm" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <StarHalf
          key={fullStars}
          className="h-6 w-6 fill-yellow-300 text-yellow-300 drop-shadow-sm"
        />
      );
    }

    return stars;
  };

  return (
    <div className={`flex ${layout === 'row' ? 'flex-row' : 'flex-col'} items-center gap-1`}>
      {renderStars()}
    </div>
  );
};

export default StarRating;
