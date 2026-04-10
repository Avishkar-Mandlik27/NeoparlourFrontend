// components/QRCodeModal.jsx   (suggested new name)

import React from 'react';

export default function QRCodeModal({
  isOpen,
  onClose,
  qrSrc,
  downloadQr,
  title = "Customer QR Code",
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] p-4"
      onClick={onClose}
    >
      <div
        className="
          bg-[#371238] border border-purple-600/40 
          rounded-xl w-full max-w-sm sm:max-w-md 
          shadow-2xl overflow-hidden
        "
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-3xl leading-none"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* QR Content */}
          <div className="space-y-6">
            <div
              className="
                bg-white/10 backdrop-blur-sm 
                p-6 rounded-xl 
                border border-purple-500/20 
                shadow-inner 
                max-w-[300px] mx-auto
              "
            >
              {qrSrc ? (
                <img
                  src={qrSrc}
                  alt="Salon QR Code"
                  className="w-full h-auto object-contain"
                  onContextMenu={(e) => e.preventDefault()}
                />
              ) : (
                <div className="
                  w-full aspect-square 
                  flex items-center justify-center 
                  bg-gray-800/40 
                  text-gray-300 
                  rounded-lg text-base
                ">
                  No QR available yet
                </div>
              )}
            </div>

            <button
              onClick={downloadQr}
              disabled={!qrSrc}
              className={`
                w-full py-3 px-6 rounded-lg font-medium transition-all text-base
                ${qrSrc
                  ? 'bg-[#FA891A] hover:bg-orange-600 text-white shadow-md active:scale-98'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }
              `}
            >
              {qrSrc ? 'Download QR Code' : 'No QR to Download'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}