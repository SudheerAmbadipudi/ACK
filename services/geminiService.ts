
import { GoogleGenAI, Type } from "@google/genai";
import { MenuItem } from "../types";

export const aiConcierge = {
  async filterMenu(query: string, menu: MenuItem[]): Promise<string[]> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const menuContext = menu.map(m => `ID: ${m.id}, Name: ${m.name}, Category: ${m.category}, Description: ${m.description}, Price: ${m.price}`).join('\n');
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a helpful food waiter. Based on the user's query: "${query}", return a JSON list of IDs for the items that match best from the menu below.
        Menu:
        ${menuContext}
        
        Return ONLY a JSON array of strings (item IDs). If nothing matches, return an empty array.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });

      return JSON.parse(response.text || "[]");
    } catch (error) {
      console.error("AI Error:", error);
      return [];
    }
  },

  async suggestDish(query: string): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `A customer says: "${query}". Provide a short, enthusiastic, 1-sentence recommendation or response.`,
      });
      return response.text || "I recommend our special Truffle Risotto!";
    } catch {
      return "How can I help you with your order today?";
    }
  }
};
