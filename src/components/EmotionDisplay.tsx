import React from 'react';
import { EmotionResult } from '../types/emotion';

interface EmotionDisplayProps {
  emotion: EmotionResult | null;
}

const EmotionDisplay: React.FC<EmotionDisplayProps> = ({ emotion }) => {
  const getEmotionColor = (emotionName: string) => {
    const colors: Record<string, string> = {
      happy: 'text-yellow-500',
      sad: 'text-blue-500',
      angry: 'text-red-500',
      surprised: 'text-purple-500',
      fearful: 'text-gray-500',
      disgusted: 'text-green-500',
      neutral: 'text-gray-400'
    };
    return colors[emotionName] || 'text-gray-400';
  };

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

  const getEmotionBgColor = (emotionName: string) => {
    const colors: Record<string, string> = {
      happy: 'bg-yellow-50 border-yellow-200',
      sad: 'bg-blue-50 border-blue-200',
      angry: 'bg-red-50 border-red-200',
      surprised: 'bg-purple-50 border-purple-200',
      fearful: 'bg-gray-50 border-gray-200',
      disgusted: 'bg-green-50 border-green-200',
      neutral: 'bg-gray-50 border-gray-200'
    };
    return colors[emotionName] || 'bg-gray-50 border-gray-200';
  };

  if (!emotion) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Emotion</h2>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-gray-500">Looking for faces...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Emotion</h2>
      
      <div className={`border-2 rounded-xl p-6 transition-all duration-300 ${getEmotionBgColor(emotion.emotion)}`}>
        <div className="text-center">
          <div className="text-6xl mb-4">{getEmotionEmoji(emotion.emotion)}</div>
          <h3 className={`text-2xl font-bold capitalize mb-2 ${getEmotionColor(emotion.emotion)}`}>
            {emotion.emotion}
          </h3>
          <div className="text-lg text-gray-600 mb-4">
            {Math.round(emotion.confidence * 100)}% confidence
          </div>
          
          {/* Confidence bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                emotion.emotion === 'happy' ? 'bg-yellow-500' :
                emotion.emotion === 'sad' ? 'bg-blue-500' :
                emotion.emotion === 'angry' ? 'bg-red-500' :
                emotion.emotion === 'surprised' ? 'bg-purple-500' :
                emotion.emotion === 'fearful' ? 'bg-gray-500' :
                emotion.emotion === 'disgusted' ? 'bg-green-500' :
                'bg-gray-400'
              }`}
              style={{ width: `${emotion.confidence * 100}%` }}
            ></div>
          </div>
        </div>

        {/* All emotions breakdown */}
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">All Detected Emotions:</h4>
          <div className="space-y-2">
            {Object.entries(emotion.allEmotions)
              .sort(([,a], [,b]) => b - a)
              .map(([emotionName, confidence]) => (
                <div key={emotionName} className="flex items-center justify-between">
                  <span className="text-sm capitalize text-gray-600 flex items-center gap-2">
                    <span>{getEmotionEmoji(emotionName)}</span>
                    {emotionName}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gray-400 h-2 rounded-full transition-all"
                        style={{ width: `${confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">
                      {Math.round(confidence * 100)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmotionDisplay;