import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// NOTE: In a real environment, verify API key existence.
const apiKey = process.env.API_KEY || 'dummy_key_for_build';
const ai = new GoogleGenAI({ apiKey });

export const enhanceProblemDescription = async (rawTitle: string, rawDescription: string): Promise<string> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found. Returning mock response.");
    return `[AI ENHANCED] ${rawDescription}\n\n(This is a placeholder. Add a valid API_KEY to .env to see real Gemini output)`;
  }

  try {
    const prompt = `
      You are a professional technical consultant. 
      Rewrite the following problem description to be clear, professional, and exciting for university students.
      
      Title: ${rawTitle}
      Draft Description: ${rawDescription}
      
      Structure the output with sections: "Context", "The Challenge", and "Expected Outcome".
      Do not include markdown code blocks, just plain text with formatting.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || rawDescription;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return rawDescription; // Fallback
  }
};

export const getStudentHint = async (problemTitle: string, problemDesc: string): Promise<string> => {
  if (!process.env.API_KEY) return "AI Hint: Break the problem down into smaller components. (Add API Key for real hints)";

  try {
    const prompt = `
      I am a computer science student trying to solve this problem:
      "${problemTitle}"
      
      Description:
      ${problemDesc}
      
      Give me a high-level architectural hint or a list of 3 steps to get started. 
      DO NOT give the code solution. Just guide me.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No hint available.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Could not generate hint at this time.";
  }
};