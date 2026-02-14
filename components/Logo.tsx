import React from 'react';

// Using the shape described in the prompt (Infinity-like loop)
export const Logo: React.FC = () => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <path 
      d="M30 50 C 30 20, 50 20, 50 50 C 50 80, 70 80, 70 50 C 70 20, 50 20, 50 50 C 50 80, 30 80, 30 50 Z" 
      stroke="currentColor" 
      strokeWidth="8" 
      strokeLinecap="round"
      className="text-white"
    />
  </svg>
);