"use client";

import React, { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { X, ZoomIn, ZoomOut, RotateCw, RefreshCw } from "lucide-react";

interface Media {
  src: string;
  type: "image" | "video";
}

interface MediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  media: Media[];
  initialIndex: number;
}

const MediaModal: React.FC<MediaModalProps> = ({
  isOpen,
  onClose,
  media,
  initialIndex,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [rotation, setRotation] = useState(0);

  if (!isOpen || !media.length) return null;

  const currentMedia = media[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
    setRotation(0); // Reset rotation when changing media
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
    setRotation(0); // Reset rotation when changing media
  };

  const handleRotate = () => {
    setRotation((prev) => prev + 90);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 z-50"
        aria-label="Đóng"
      >
        <X size={24} />
      </button>

      <div className="relative w-full h-full flex items-center justify-center">
        <TransformWrapper
          initialScale={1}
          minScale={0.5}
          maxScale={3}
          centerOnInit
          wheel={{ step: 0.2 }}
          pinch={{ step: 0.2 }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
                <button
                  onClick={() => zoomIn(0.2)}
                  className="p-2 bg-white/20 text-white rounded-full hover:bg-white/30 transition-colors"
                  aria-label="Phóng to"
                >
                  <ZoomIn size={20} />
                </button>
                <button
                  onClick={() => zoomOut(0.2)}
                  className="p-2 bg-white/20 text-white rounded-full hover:bg-white/30 transition-colors"
                  aria-label="Thu nhỏ"
                >
                  <ZoomOut size={20} />
                </button>
                <button
                  onClick={() => resetTransform()}
                  className="p-2 bg-white/20 text-white rounded-full hover:bg-white/30 transition-colors"
                  aria-label="Đặt lại"
                >
                  <RefreshCw size={20} />
                </button>
                {currentMedia.type === "image" && (
                  <button
                    onClick={handleRotate}
                    className="p-2 bg-white/20 text-white rounded-full hover:bg-white/30 transition-colors"
                    aria-label="Xoay"
                  >
                    <RotateCw size={20} />
                  </button>
                )}
              </div>

              <TransformComponent
                wrapperClass="w-full h-full flex items-center justify-center"
                contentClass="flex items-center justify-center"
              >
                {currentMedia.type === "image" ? (
                  <img
                    src={currentMedia.src}
                    alt="Media"
                    className="max-w-full max-h-full object-contain"
                    style={{ transform: `rotate(${rotation}deg)` }}
                  />
                ) : (
                  <video
                    src={currentMedia.src}
                    controls
                    autoPlay
                    className="max-w-full max-h-full object-contain"
                  />
                )}
              </TransformComponent>
            </>
          )}
        </TransformWrapper>

        {media.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10"
              aria-label="Trước"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10"
              aria-label="Tiếp theo"
            >
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default MediaModal;