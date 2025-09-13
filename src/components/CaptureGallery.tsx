import React from 'react';
import { Download, Calendar, Smile } from 'lucide-react';
import { CapturedPhoto } from '../types/emotion';

interface CaptureGalleryProps {
  captures: CapturedPhoto[];
  onDownload: (capture: CapturedPhoto) => void;
}

const CaptureGallery: React.FC<CaptureGalleryProps> = ({ captures, onDownload }) => {
  const getEmotionEmoji = (emotionName: string) => {
    const emojis: Record<string, string> = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      surprised: '😲',
      fearful: '😨',
      disgusted: '🤢',
      neutral: '😐'
    };
    return emojis[emotionName] || '😐';
  };

  const getEmotionColor = (emotionName: string) => {
    const colors: Record<string, string> = {
      happy: 'text-yellow-600',
      sad: 'text-blue-600',
      angry: 'text-red-600',
      surprised: 'text-purple-600',
      fearful: 'text-gray-600',
      disgusted: 'text-green-600',
      neutral: 'text-gray-600'
    };
    return colors[emotionName] || 'text-gray-600';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Smile size={20} className="text-gray-600" />
        <h2 className="text-xl font-semibold text-gray-800">Captured Expressions</h2>
        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
          {captures.length}
        </span>
      </div>

      {captures.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {captures.map((capture) => (
            <div key={capture.id} className="bg-gray-50 rounded-lg overflow-hidden group hover:shadow-md transition-shadow">
              <div className="aspect-video relative">
                <img
                  src={capture.imageData}
                  alt={`${capture.emotion} expression`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                  <button
                    onClick={() => onDownload(capture)}
                    className="opacity-0 group-hover:opacity-100 bg-white hover:bg-gray-100 text-gray-700 p-2 rounded-full shadow-lg transition-all"
                    title="Download image"
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
              
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getEmotionEmoji(capture.emotion)}</span>
                    <span className={`font-medium capitalize ${getEmotionColor(capture.emotion)}`}>
                      {capture.emotion}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {Math.round(capture.confidence * 100)}%
                  </span>
                </div>
                
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Calendar size={12} />
                  <span>{capture.timestamp.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📸</div>
          <p className="text-gray-500">No captures yet</p>
          <p className="text-sm text-gray-400 mt-2">
            Click the camera button when an emotion is detected to capture it
          </p>
        </div>
      )}
    </div>
  );
};

export default CaptureGallery;