export interface EmotionResult {
  emotion: string;
  confidence: number;
  timestamp: Date;
  allEmotions: {
    [key: string]: number;
  };
}

export interface CapturedPhoto {
  id: string;
  imageData: string;
  emotion: string;
  confidence: number;
  timestamp: Date;
}