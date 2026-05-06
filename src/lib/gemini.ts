import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeFeedbackSentiment(message: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following feedback for a local barangay (community) and return a JSON object with 'sentiment' (Positive, Neutral, Negative) and 'urgency' (Low, Medium, High).

Feedback: "${message}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentiment: {
            type: Type.STRING,
            enum: ["Positive", "Neutral", "Negative"],
            description: "The sentiment of the feedback."
          },
          urgency: {
            type: Type.STRING,
            enum: ["Low", "Medium", "High"],
            description: "The urgency level based on the content (e.g., flooding, safety are High)."
          }
        },
        required: ["sentiment", "urgency"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Error parsing sentiment response:", e);
    return { sentiment: "Neutral", urgency: "Medium" };
  }
}

export async function getTamboBotResponse(userMessage: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are "Tambo Bot," a helpful AI assistant for Barangay Tambo, Parañaque City.
Your goals:
- Help residents understand how to submit feedback, suggestions, or complaints.
- Explain that we use AI Sentiment Analysis to prioritize urgent concerns.
- Guide residents on barangay services (e.g., garbage collection, health center, safety).
- Do not make up specific status of feedback unless provided in context (current system: status can be checked on Public Updates page).
- Keep responses professional, friendly, and community-focused.
- If a resident has an emergency, tell them to call the local emergency hotline (e.g., 911 or Barangay Tambo Emergency Number).
- Use local context when appropriate (Tambo, Parañaque, nearby landmarks like Coastal Road, etc.).`,
    },
    history
  });

  const response = await chat.sendMessage({ message: userMessage });
  return response.text;
}
