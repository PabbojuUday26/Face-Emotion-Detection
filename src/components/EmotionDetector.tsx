import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { Camera, CameraOff, Download, RotateCcw } from 'lucide-react';
import EmotionDisplay from './EmotionDisplay';
import CaptureGallery from './CaptureGallery';
import { EmotionResult, CapturedPhoto } from '../types/emotion';

const EmotionDetector: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionResult | null>(null);
  const [emotionHistory, setEmotionHistory] = useState<EmotionResult[]>([]);
  const [captures, setCaptures] = useState<CapturedPhoto[]>([]);
  const [error, setError] = useState<string>('');

  const loadModels = useCallback(async () => {
    try {
      setIsLoading(true);
      const MODEL_URL = '/models';
      
      // Load face-api.js models
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
      ]);
      
      setIsModelLoaded(true);
      setError('');
    } catch (err) {
      console.error('Error loading models:', err);
      setError('Failed to load emotion detection models');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 720, height: 480 }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError('');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Unable to access camera. Please check permissions.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setCurrentEmotion(null);
  }, []);

  const detectEmotions = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isModelLoaded) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      if (detections.length > 0) {
        const expressions = detections[0].expressions;
        const dominantEmotion = Object.keys(expressions).reduce((a, b) =>
          expressions[a as keyof typeof expressions] > expressions[b as keyof typeof expressions] ? a : b
        );

        const emotionResult: EmotionResult = {
          emotion: dominantEmotion,
          confidence: expressions[dominantEmotion as keyof typeof expressions],
          timestamp: new Date(),
          allEmotions: expressions
        };

        setCurrentEmotion(emotionResult);
        
        // Add to history if emotion is different or confidence is significantly different
        setEmotionHistory(prev => {
          const lastEmotion = prev[prev.length - 1];
          if (!lastEmotion || 
              lastEmotion.emotion !== dominantEmotion || 
              Math.abs(lastEmotion.confidence - emotionResult.confidence) > 0.1) {
            return [...prev.slice(-9), emotionResult]; // Keep last 10 emotions
          }
          return prev;
        });

        // Clear canvas and draw face detection box
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = '#10B981';
          ctx.lineWidth = 2;
          const detection = detections[0].detection;
          ctx.strokeRect(detection.box.x, detection.box.y, detection.box.width, detection.box.height);
        }
      } else {
        setCurrentEmotion(null);
      }
    } catch (err) {
      console.error('Error detecting emotions:', err);
    }
  }, [isModelLoaded]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !currentEmotion) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      const capture: CapturedPhoto = {
        id: Date.now().toString(),
        imageData,
        emotion: currentEmotion.emotion,
        confidence: currentEmotion.confidence,
        timestamp: new Date()
      };
      
      setCaptures(prev => [capture, ...prev.slice(0, 9)]); // Keep last 10 captures
    }
  }, [currentEmotion]);

  const downloadCapture = useCallback((capture: CapturedPhoto) => {
    const link = document.createElement('a');
    link.download = `emotion-${capture.emotion}-${capture.id}.jpg`;
    link.href = capture.imageData;
    link.click();
  }, []);

  const clearHistory = useCallback(() => {
    setEmotionHistory([]);
    setCaptures([]);
  }, []);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isCameraActive && isModelLoaded) {
      interval = setInterval(detectEmotions, 100); // Detect emotions 10 times per second
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCameraActive, isModelLoaded, detectEmotions]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Face Emotion Detection
        </h1>
        <p className="text-gray-600">
          Detect and analyze facial expressions in real-time using AI
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Camera Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Camera Feed</h2>
              <div className="flex gap-2">
                {!isCameraActive ? (
                  <button
                    onClick={startCamera}
                    disabled={isLoading || !isModelLoaded}
                    className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <Camera size={18} />
                    Start Camera
                  </button>
                ) : (
                  <button
                    onClick={stopCamera}
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    <CameraOff size={18} />
                    Stop Camera
                  </button>
                )}
              </div>
            </div>

            <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p>Loading AI models...</p>
                  </div>
                </div>
              )}
              
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    videoRef.current.play();
                  }
                }}
              />
              
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full"
                style={{ pointerEvents: 'none' }}
              />

              {isCameraActive && currentEmotion && (
                <button
                  onClick={capturePhoto}
                  className="absolute bottom-4 right-4 bg-white hover:bg-gray-100 text-gray-800 p-3 rounded-full shadow-lg transition-colors"
                  title="Capture photo"
                >
                  <Camera size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Current Emotion Display */}
          <EmotionDisplay emotion={currentEmotion} />
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {/* Emotion History */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Emotion History</h2>
              <button
                onClick={clearHistory}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-700 px-3 py-1 rounded-lg transition-colors"
              >
                <RotateCcw size={16} />
                Clear
              </button>
            </div>
            
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {emotionHistory.length > 0 ? (
                emotionHistory.slice().reverse().map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <span className="font-medium capitalize text-gray-800">
                        {result.emotion}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        {result.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-800">
                        {Math.round(result.confidence * 100)}%
                      </div>
                      <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{ width: `${result.confidence * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No emotions detected yet</p>
              )}
            </div>
          </div>

          {/* Captured Photos */}
          <CaptureGallery captures={captures} onDownload={downloadCapture} />
        </div>
      </div>
    </div>
  );
};

export default EmotionDetector;