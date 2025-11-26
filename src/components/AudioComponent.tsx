import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioProp {
  uri: string;
}

const Audiocomponent = ({ uri }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Extract filename from URI
  const getFileName = () => {
    return uri
      .split('/')
      .pop()?.split('?')[0]  // Remove query parameters
      .replace(/%20/g, ' ')  // Convert URL-encoded spaces to normal spaces
      .replace(/%2B/g, '+') // Convert URL-encoded plus signs
      || 'audio-file';      // Fallback name
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    audioRef.current.currentTime = newTime;
  };
useEffect(() => {
  const audio = audioRef.current;
  if (!audio) return;

  const updateTime = () => setCurrentTime(audio.currentTime);

  const updateDuration = () => {
    if (!isNaN(audio.duration) && isFinite(audio.duration)) {
      setDuration(audio.duration);
    }
  };

  const forceLoadDuration = () => {
    const interval = setInterval(() => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
        clearInterval(interval);
      }
    }, 200);

    // Stop trying after 5 seconds
    setTimeout(() => clearInterval(interval), 5000);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('loadedmetadata', updateDuration);
  audio.addEventListener('canplaythrough', updateDuration);
  audio.addEventListener('ended', handleEnded);

  forceLoadDuration(); // fallback for when metadata isn't immediately available

  return () => {
    audio.removeEventListener('timeupdate', updateTime);
    audio.removeEventListener('loadedmetadata', updateDuration);
    audio.removeEventListener('canplaythrough', updateDuration);
    audio.removeEventListener('ended', handleEnded);
  };
}, []);


  return (
    <div className="w-full max-w-md bg-white p-4 rounded-xl shadow-lg">
      <audio ref={audioRef} src={uri} preload="metadata" />
      
      <div className="flex items-center gap-4">
        {/* Play/Pause Button */}
        <button
          onClick={togglePlayback}
          className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors"
        >
          {isPlaying ? (
            <Pause className="text-white" size={20} />
          ) : (
            <Play className="text-white ml-0.5" size={20} />
          )}
        </button>

        {/* Progress Section */}
        <div className="flex-1">
          {/* Filename Display */}
          <div className="text-xs text-gray-500 mb-1 truncate">
            {getFileName()}
          </div>

          {/* Time Info */}
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">{formatTime(currentTime)}</span>
            <span className="text-gray-400">-一</span>
            <span className="text-gray-600">{formatTime(duration)}</span>
          </div>
          
          {/* Progress Bar */}
          <input
            type="range"
            min="0"
            max={duration || 1}
            value={currentTime}
            onChange={handleSliderChange}
            className="w-full h-1 bg-gray-200 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${(currentTime / (duration || 1)) * 100}%, #e5e7eb ${(currentTime / (duration || 1)) * 100}%, #e5e7eb 100%)`
            }}
          />
        </div>

        {/* Additional Icon */}
        <span className="text-gray-600 text-lg ml-2">只</span>
      </div>
    </div>
  );
};

export default Audiocomponent;