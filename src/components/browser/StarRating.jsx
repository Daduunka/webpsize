import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({
    rating = 0,
    onChange,
    size = 14,
    readOnly = false
}) => {
    const [hoverRating, setHoverRating] = useState(null);

    const activeRating = hoverRating !== null ? hoverRating : (rating || 0);

    const handleClick = (e, starValue) => {
        e.stopPropagation();
        if (readOnly || !onChange) return;
        // If clicking the currently selected star, toggle to 0
        if (rating === starValue) {
            onChange(0);
        } else {
            onChange(starValue);
        }
    };

    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                userSelect: 'none'
            }}
            onMouseLeave={() => !readOnly && setHoverRating(null)}
        >
            {[1, 2, 3, 4, 5].map((starValue) => {
                const isFilled = starValue <= activeRating;
                return (
                    <button
                        key={starValue}
                        type="button"
                        disabled={readOnly}
                        onClick={(e) => handleClick(e, starValue)}
                        onMouseEnter={() => !readOnly && setHoverRating(starValue)}
                        style={{
                            background: 'none',
                            border: 'none',
                            padding: '1px',
                            margin: 0,
                            cursor: readOnly ? 'default' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isFilled ? '#fbbf24' : 'var(--text-secondary)',
                            opacity: isFilled ? 1 : 0.45,
                            transition: 'transform 0.1s ease, color 0.15s ease, opacity 0.15s ease',
                            transform: !readOnly && hoverRating === starValue ? 'scale(1.2)' : 'scale(1)'
                        }}
                        title={readOnly ? `${rating} ★` : `Ohodnotit ${starValue} ★`}
                    >
                        <Star
                            size={size}
                            fill={isFilled ? '#fbbf24' : 'transparent'}
                            strokeWidth={isFilled ? 0 : 1.5}
                            stroke="currentColor"
                        />
                    </button>
                );
            })}
        </div>
    );
};

export default StarRating;
