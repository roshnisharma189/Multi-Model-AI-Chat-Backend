import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from the .env file");
}

const ai = new GoogleGenAI({ apiKey });

const interaction = await ai.interactions.create({
  model: "gemini-3.8-flash",
  input: "do you know who is narendra modi",
});

console.log(interaction.output_text);