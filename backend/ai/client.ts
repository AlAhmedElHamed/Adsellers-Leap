import { secret } from "encore.dev/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Secret for the Gemini API key.
// TODO: Set this in the Leap UI under the Infrastructure tab.
export const geminiAPIKey = secret("GeminiAPIKey");

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(geminiAPIKey());

// Export the model to be used in other files
export const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
