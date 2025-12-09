import React from 'react';
import Image from 'next/image';
import styles from '@/app/styles/styles';

const LoadingComponent = () => {
    return (
        <div className="flex flex-col items-center justify-center">
            <div className="flex space-x-2 mb-4">
                <div className="w-4 h-4 bg-dark-slate-blue rounded-full animate-bounce"></div>
                <div className="w-4 h-4 bg-golden rounded-full animate-bounce200"></div>
                <div className="w-4 h-4 bg-dark-slate-blue rounded-full animate-bounce400"></div>
            </div>
            <span className={`${styles.labelText} text-gray`}>LOADING</span>
            <style jsx>{`
                @keyframes bounce {
                    0%, 100% {
                        transform: translateY(0);
                    }
                    50% {
                        transform: translateY(-15px);
                    }
                }
                .animate-bounce {
                    animation: bounce 0.6s infinite;
                }
                .animate-bounce200 {
                    animation: bounce 0.6s infinite 0.2s;
                }
                .animate-bounce400 {
                    animation: bounce 0.6s infinite 0.4s;
                }
            `}</style>
        </div>
    );
};

const LoadingBar = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white text-gray">
            <div className="relative flex items-center justify-center w-64 h-64">
                <div className="absolute inset-0 flex items-center justify-center animate-spin-slow">
                    <Image src="/images/fsbi_100x100.png" alt="For Sale By Investors" width={100} height={100} className="z-10" />
                </div>
                <div className="absolute inset-0 rounded-full border-4 border-dark-slate-blue animate-spin-slow"></div>
            </div>
            <p className="mt-4 text-gray">For Sale By Investors</p>
            <style jsx>{`
                @keyframes spin-slow {
                    from {
                        transform: rotate(0deg);
                    }
                    to {
                        transform: rotate(360deg);
                    }
                }
                .animate-spin-slow {
                    animation: spin-slow 3s linear infinite;
                }
            `}</style>
        </div>
    );
};

const LoadingScreen = ({text}) => {
    return (
      <div className="flex flex-col items-center justify-center animate-fadeIn">
        <div className="flex space-x-2 mb-3">
          <div className="w-4 h-4 bg-dark-slate-blue rounded-full animate-bounce" />
          <div className="w-4 h-4 bg-golden rounded-full animate-bounce200" />
          <div className="w-4 h-4 bg-dark-slate-blue rounded-full animate-bounce400" />
        </div>
        <span className="text-sm text-gray font-medium tracking-widest">{text}</span>
  
        <style jsx>{`
          @keyframes bounce {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-12px);
            }
          }
  
          .animate-bounce {
            animation: bounce 0.5s infinite;
          }
          .animate-bounce200 {
            animation: bounce 0.5s infinite 0.2s;
          }
          .animate-bounce400 {
            animation: bounce 0.5s infinite 0.4s;
          }
  
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-in-out forwards;
          }
  
          @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
        `}</style>
      </div>
    );
  };


  

export { LoadingComponent, LoadingBar, LoadingScreen };
