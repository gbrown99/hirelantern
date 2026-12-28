import { Star } from 'lucide-react';
import { useState } from 'react';

const VALUES = [1, 2, 3, 4, 5];

export function Stars({ rating, size = 18 }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex">
      {VALUES.map((value) => (
        <Star
          key={value}
          size={size}
          aria-hidden
          className={value <= Math.round(rating) ? 'text-yellow-400' : 'text-neutral-600'}
          fill="currentColor"
        />
      ))}
    </span>
  );
}

// Picks a rating. Pressing the chosen star again takes the rating away.
export function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div role="group" aria-label="Rating (optional)" className="flex items-center">
      {VALUES.map((star) => (
        <button
          key={star}
          type="button"
          className="p-0.5"
          aria-label={star === 1 ? '1 star' : `${star} stars`}
          aria-pressed={value === star}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(value === star ? null : star)}
        >
          <Star
            size={26}
            aria-hidden
            className={star <= (hovered || value) ? 'text-yellow-400' : 'text-neutral-600'}
            fill="currentColor"
          />
        </button>
      ))}
    </div>
  );
}
