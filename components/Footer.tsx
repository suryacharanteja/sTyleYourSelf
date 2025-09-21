/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const REMIX_SUGGESTIONS = [
  "Remix idea: Create a 'Village Vogue' book to share with friends.",
  "Remix idea: Use the 'Bazaar Buddy' to find a twin for your cloth in the market.",
  "Remix idea: Add a little sparkle with bangles, a bindi, or a colorful scarf.",
  "Remix idea: Get a 'Panchayat Score' from the elders on your style.",
  "Remix idea: Save your most-loved outfits in your 'Memory Trunk'.",
  "Remix idea: Splash a 'Rainbow of Hues' on your garments.",
  "Remix idea: Style a special look for the next village 'Mela' (fair).",
  "Remix idea: Get a second opinion from your 'Best Sakhi' (friend).",
  "Remix idea: Play 'Mix-n-Match' with old clothes to create a new look."
];

interface FooterProps {
  isOnDressingScreen?: boolean;
}

const Footer: React.FC<FooterProps> = ({ isOnDressingScreen = false }) => {
  const [suggestionIndex, setSuggestionIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSuggestionIndex((prevIndex) => (prevIndex + 1) % REMIX_SUGGESTIONS.length);
    }, 4000); // Change suggestion every 4 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <footer className={`fixed bottom-0 left-0 right-0 bg-google-gray-50/80 backdrop-blur-md border-t border-google-gray-200 p-3 z-50 ${isOnDressingScreen ? 'hidden sm:block' : ''}`}>
      <div className="mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-google-gray-700 max-w-7xl px-4">
        <p>
          Created by{' '}
          <a 
            href="https://x.com/ammaar" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-semibold text-google-gray-900 hover:underline"
          >
            @CharanTheAiGuy
          </a>
        </p>
        <p>
          @copyright2025 nDimensions.AI
        </p>
        <div className="h-4 mt-1 sm:mt-0 flex items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={suggestionIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                className="text-center sm:text-right"
              >
                {REMIX_SUGGESTIONS[suggestionIndex]}
              </motion.p>
            </AnimatePresence>
        </div>
      </div>
    </footer>
  );
};

export default Footer;