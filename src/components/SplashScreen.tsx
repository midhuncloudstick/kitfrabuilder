import React from 'react';
import splashGif from '@/assets/KITFRA-GIF.gif'
const SplashScreen = () => {
  return (
    <div>
      <div className="fixed inset-0 flex flex-col  items-center justify-center bg-white z-50">
      <img src={splashGif} alt="Loading..." className="w-[30%]" />

       <div className="text-center fixed bottom-16">
          <a
            href="https://cloudhousetechnologies.com/"
            target="_blank"
            rel="noopener noreferrer"
            // Combined modern styling and animation
            className="
              inline-block 
              text-sm
              font-semibold
              bg-gradient-to-r 
              from-pink-500 
              via-violet-600 
              to-orange-500 
              bg-clip-text 
              text-transparent           
              transition-all
              duration-500 
              hover:opacity-90 
              focus:ring-2 
              focus:ring-violet-400 
              focus:ring-opacity-50 
              hover:scale-[1.03]
              transform
              fade-in
            "
            style={{
              // Adding a subtle, non-hover text-shadow to make the gradient pop a bit more, 
              // simulating a slight inner glow effect which is modern and attractive.
              textShadow: '0 0 5px rgba(139, 92, 246, 0.4)' // Soft violet/pink glow
            }}
          >
            Powered by CloudHouse
          </a>
        </div>
    </div>
   
    </div>
    
  );
};
export default SplashScreen;