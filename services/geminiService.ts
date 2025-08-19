
import { GoogleGenAI } from "@google/genai";
import { KnowledgeGraph, GeminiResponse } from '../types';
import { GEMINI_PROMPT } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function analyzeTextWithGemini(
    knowledgeGraph: KnowledgeGraph,
    textChunk: string
): Promise<GeminiResponse> {

    const knowledgeGraphForPrompt = {
        ...knowledgeGraph,
        entities: knowledgeGraph.entities.map(({ id, name, label }) => ({ id, name, label })),
    };

    const requestPayload = {
        knowledge_graph: knowledgeGraphForPrompt,
        text_chunk: textChunk,
    };

    const fullPrompt = `${GEMINI_PROMPT}\nUSER INPUT:\n${JSON.stringify(requestPayload, null, 2)}`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
            config: {
                responseMimeType: "application/json",
            }
        });

        const responseText = response.text.trim();
        
        // Sometimes the model might wrap the JSON in markdown backticks
        const cleanedJsonString = responseText.replace(/^```json\s*|```\s*$/g, '');
        
        const parsedResponse: GeminiResponse = JSON.parse(cleanedJsonString);
        return parsedResponse;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error && error.message.includes("token count exceeds")) {
             throw new Error("A text chunk is still too large for the AI model. Please try a smaller or less dense document.");
        }
        throw new Error("Failed to get a valid response from the AI model.");
    }
}
