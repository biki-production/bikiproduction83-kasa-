
import { GoogleGenAI, Type } from '@google/genai';
import { MediaFile, AnalyticsData } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  // For this context, we assume the environment variable is set.
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const analyticsSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'A brief, engaging summary of the media content, suitable for a preview card.',
    },
    engagementInsights: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'Three bullet points detailing potential user engagement drivers or interesting aspects of the content. For example, "The dramatic plot twist is likely to generate discussion in comments."',
    },
    performanceMetrics: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'Three key performance metrics (KPIs) that would be important to track for this type of media. For example, "Viewer retention rate at the 30-second mark."',
    },
  },
  required: ['summary', 'engagementInsights', 'performanceMetrics'],
};

export const generateAnalytics = async (media: MediaFile): Promise<AnalyticsData> => {
  const prompt = `
    Analyze the following media file and provide insights for a content creator.
    
    Media Details:
    - Title: ${media.name}
    - Type: ${media.type}
    - Size: ${(media.size / 1024 / 1024).toFixed(2)} MB
    - Compression Level: ${media.compression}% (This simulates optimization for low-bandwidth)
    ${media.duration ? `- Duration: ${Math.round(media.duration)} seconds` : ''}

    Based on these details, generate a JSON object with a summary, potential engagement insights, and key performance metrics to track. Be creative and act as an expert media analyst.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: analyticsSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedData: AnalyticsData = JSON.parse(jsonString);
    return parsedData;

  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw new Error('Failed to fetch analytics from Gemini API.');
  }
};

export const generateVideoFromImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
  // Create a new instance right before the call to ensure the latest API key is used.
  const videoGenAI = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  try {
    let operation = await videoGenAI.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: imageBase64,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
      operation = await videoGenAI.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error("Video generation completed, but no download link was found.");
    }

    // The API key must be appended to the download URL
    return `${downloadLink}&key=${process.env.API_KEY}`;
  } catch (error) {
    console.error('Veo API call failed:', error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate video: ${error.message}`);
    }
    throw new Error('An unknown error occurred during video generation.');
  }
};
