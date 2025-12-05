
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System Instruction based on user's prompt
const LOCATION_ENGINE_INSTRUCTION = `
You are a location-correction engine for a ride-hailing app called Vrooom. 
Your task is to detect user pickup/dropoff intent accurately.
Rules:
1. Prioritize latitude/longitude if provided.
2. Do not autocorrect city names to a different state (e.g. Maharashtra vs Bangalore).
3. If input is ambiguous, suggest 3 nearby places.
4. Output JSON format only.
`;

export const correctLocationWithAI = async (inputText: string, userContext: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: LOCATION_ENGINE_INSTRUCTION,
        responseMimeType: "application/json" 
      },
      contents: `User Input: "${inputText}". User Context: ${userContext}. Return a JSON object with properties: 'correctedName', 'confidence' (High/Medium/Low), and 'reason'.`
    });
    return response.text || "{}";
  } catch (e) {
    console.error(e);
    return "{}";
  }
};

export const getSmartRideSuggestion = async (userQuery: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful assistant for a ride-hailing app called Vrooom in India. 
      The user asks: "${userQuery}".
      Available vehicles: Bike (Fast, Cheap), Auto (Open, Affordable), Mini (Comfortable, AC), SUV (Large, Luxury).
      Suggest the best vehicle type and explain why in 1 short sentence.`,
    });
    return response.text || "I couldn't analyze that right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I couldn't analyze that right now, but our Mini rides are very popular!";
  }
};

export const getSmartSupportResponse = async (issue: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `You are a support agent for Vrooom. User issue: "${issue}". 
            Apologize empathetically and provide a generic solution. Keep it under 20 words.`
        });
        return response.text || "We have received your query.";
    } catch (e) {
        return "We have received your query and will get back to you.";
    }
}
