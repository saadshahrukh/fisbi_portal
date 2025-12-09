import React, { useState } from 'react';
import { FaChevronUp , FaChevronDown } from "react-icons/fa";

export default function ImageCarousel({ images = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prev = () => setCurrentIndex(idx => idx <= 0 ? images.length - 1 : idx - 1);
  const next = () => setCurrentIndex(idx => idx >= images.length - 1 ? 0 : idx + 1);
  const goTo = idx => setCurrentIndex(idx);

  if (!images.length) return null;

  return (
    <div className="flex items-center justify-center gap-10 my-10">
      {/* Main image with fixed size container */}
      <div className="flex-shrink-0 w-full max-w-4xl h-[70vh] bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          className="w-full h-full object-fit"
        />
      </div>

      {/* Thumbnails & arrows */}
      <div className="flex flex-col items-center justify-center">
        <button onClick={prev} className="p-1 mb-2">
          <FaChevronUp size={20} />
        </button>

        <div className="flex-1 overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [-webkit-overflow-scrolling:touch] space-y-2 max-h-80">
          {images.map((src, idx) => (
            <div key={idx} className="w-[120px] h-[20vh] rounded overflow-hidden">
              <img
                src={src}
                alt={`Thumb ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={
                  "w-full h-full object-cover cursor-pointer transition-opacity " +
                  (idx === currentIndex ? 'opacity-100 ring-2 ring-blue-500' : 'opacity-60 hover:opacity-100')
                }
              />
            </div>
          ))}
        </div>

        <button onClick={next} className="p-1 mt-2">
          <FaChevronDown  size={20} />
        </button>
      </div>
    </div>
  );
}