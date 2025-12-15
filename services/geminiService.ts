import { GoogleGenAI, Type } from "@google/genai";
import { ImageResolution, ParsedMenuResponse } from "../types";

// Helper to get client with current key
const getAiClient = () => {
  // We use process.env.API_KEY which is injected by the environment/browser context
  // specifically when using window.aistudio.openSelectKey() logic in the main app.
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const parseMenuText = async (menuText: string): Promise<ParsedMenuResponse> => {
  const ai = getAiClient();
  
  // Use Flash for fast text extraction
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Extract a list of dishes from the following restaurant menu text. 
    Ignore beverages, sides that aren't main items, or prices. 
    Return a JSON object with a "dishes" array, where each item has "name" and "description".
    If a description is missing, infer a short appetizing one based on the name.
    
    MENU TEXT:
    ${menuText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dishes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "description"]
            }
          }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as ParsedMenuResponse;
  }
  throw new Error("Failed to parse menu text");
};

export const generateDishImage = async (
  dishName: string, 
  dishDescription: string, 
  stylePrompt: string,
  resolution: ImageResolution
): Promise<string> => {
  const ai = getAiClient();

  const prompt = `Professional food photography of ${dishName}. ${dishDescription}. 
  Style: ${stylePrompt}. 
  Highly detailed, photorealistic, 8k, gastronomic presentation.`;

  // Use Gemini 3 Pro Image Preview for high quality generation
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        imageSize: resolution, // 1K, 2K, or 4K
        aspectRatio: "1:1" 
      }
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image generated");
};

export const editDishImage = async (
  base64Image: string, 
  editPrompt: string
): Promise<string> => {
  const ai = getAiClient();
  
  // Clean base64 string if needed (remove data:image/png;base64, prefix)
  const base64Data = base64Image.split(',')[1] || base64Image;

  // Use Gemini 2.5 Flash Image for editing (Nano banana)
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/png',
            data: base64Data
          }
        },
        {
          text: `Edit this image: ${editPrompt}. Maintain the high quality food photography style.`
        }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to edit image");
};
