'use client';

import { useState } from 'react';
import { StarRating } from "@/app/components/StarRating";

export const RateUs = ({ isVisible, onClose }) => {
  const [showStarRating, setShowStarRating] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white rounded-lg pb-[30px] shadow-lg w-[544px] relative">
        {isSubmitted ? (
          <div className="text-center p-6">
            <h2 className="text-lg font-semibold text-green-600">Thank You!</h2>
            <p className="mt-2">Your rating has been submitted successfully.</p>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 bg-dark-slate-blue-900 text-white rounded hover:bg-dark-slate-blue-950"
            >
              Close
            </button>
          </div>
        ) : showStarRating ? (
          <div className="p-4 text-center">
            <h2 className="text-lg font-semibold text-dark-slate-blue-900">Rate Your Experience</h2>
            <StarRating 
              question="How was the performance of the Buyer’s Agent" 
              onSubmit={() => setIsSubmitted(true)} 
            />
            <button
              onClick={() => setIsSubmitted(true)}
              className="mt-4 px-4 py-2 bg-dark-slate-blue-900 text-white rounded hover:bg-dark-slate-blue-950"
            >
              Submit Rating
            </button>
          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-lg font-semibold text-white bg-dark-slate-blue-900 p-3 rounded-t-lg">
              Love FSBI?
            </h2>
            <div className='pt-[20px] pb-[30px] pl-[50px] pr-[50px]'>
              <p className="mt-4 text-gray-800">Would you mind taking a moment to rate it?</p>
              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-dark-slate-blue-200 font-medium text-gray-800 rounded-[10px] hover:bg-dark-slate-blue-100"
                >
                  Maybe Later
                </button>
                <button
                  onClick={() => setShowStarRating(true)}
                  className="px-12 py-2 bg-dark-slate-blue-900 text-white rounded-[10px] hover:bg-dark-slate-blue-800"
                >
                  Rate Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};



