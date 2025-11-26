import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import logo from "@/assets/LOGOwithName.png"

interface CarouselProps {
  images: string[];
  height: string;
  setImage: (image: string) => void;
  setIsDialogOpen: (isOpen: boolean) => void;
}

const Carousel: React.FC<CarouselProps> = ({ 
  images, 
  height, 
  setImage,
  setIsDialogOpen 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const prevSlide = () => {
    const newIndex = currentIndex === 0 ? (images?.length || 1) - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const nextSlide = () => {
    const newIndex = currentIndex === (images?.length || 1) - 1 ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Placeholder image URL (you can replace this with your own)

  return (
    <div
      style={{ height }}
      className={`relative w-full max-w-2xl mx-auto overflow-hidden group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Images container */}
      <div className="flex h-full w-full">
        {images?.length > 0 ? (
          images.map((img, index) => (
            <div
              key={index}
              className="w-full h-full flex-shrink-0 flex items-center justify-center"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
                transition: 'transform 0.5s ease-in-out',
              }}
            >
              <img
                onClick={() => {                
                  setImage(img);
                  setIsDialogOpen(true);
                }}
                src={img}
                alt={`Slide ${index + 1}`}
                className="w-full h-full object-contain cursor-pointer"
              />
            </div>
          ))
        ) : (
          <div className="relative w-full h-full flex-shrink-0 flex items-center justify-center">
            <div className="absolute !flex z-50 bg-black/20 w-full !h-full !font-semibold justify-center items-center">No Update Images Available</div>
            <img
              src={logo}
              alt="No images available"
              className="w-full h-full blur-sm object-contain"
            />
          </div>
        )}
      </div>

      {/* Navigation Arrows - Show on hover only when there are images */}
      {isHovered && images?.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute top-1/2 left-4 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-all duration-200"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={nextSlide}
            className="absolute top-1/2 right-4 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-all duration-200"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* Dots indicator - Only show when there are multiple images */}
      {images?.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                currentIndex === index ? "bg-blue-500 w-4" : "bg-gray-400"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;