import { GoogleGenerativeAI } from "@google/generative-ai";
import type { SolarAnalysisResult, VideoAuditResult, Appliance } from "../types";

// In a real app, this should be in an environment variable.
// Using the provided key for this specific build request.
const API_KEY = import.meta.env.VITE_API_KEY || "AIzaSyAVCY2TKGS5NrV4WU-ta3wxmJJwZEs3x0c";

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export const analyzeRoofImage = async (file: File): Promise<SolarAnalysisResult> => {
    try {
        const prompt = "Analyze this roof image. Estimate the usable shadow-free area in square meters. Return JSON with: usableRoofAreaSqM (number), reasoning (string), and confidenceScore (number 0-1). Assume obstructions reduce area by 30%. Output ONLY valid JSON.";

        const imageBase64 = await fileToGenerativePart(file);

        const result = await model.generateContent([prompt, imageBase64]);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error analyzing roof image:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to analyze roof image");
    }
};

export const scanRoomImage = async (file: File): Promise<Appliance[]> => {
    try {
        const prompt = "Analyze this room photo. Detect electrical appliances. Return a JSON array where each item has: id (string), name (string), wattage (estimated number), quantity (number), hoursPerDay (default to 4), category (one of 'Cooling', 'Heating', 'Lighting', 'Entertainment', 'Kitchen', 'Other'). Output ONLY valid JSON.";

        const imageBase64 = await fileToGenerativePart(file);

        const result = await model.generateContent([prompt, imageBase64]);
        const response = await result.response;
        const text = response.text();

        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error scanning room:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to scan room");
    }
};

export const analyzeApplianceVideo = async (file: File): Promise<VideoAuditResult> => {
    try {
        // Note: Direct video upload to Gemini API has size/processing limits in browser.
        // For this demo, we will assume the user uploads a small clip or we extract frames.
        // To keep it simple and robust for a frontend-only demo, we'll try to treat it as a heavy multimodal request 
        // or simulate it if the file is too large. 
        // However, the prompt asks to "Send the video to Gemini". 
        // The JS SDK supports video via File API if we convert to base64, but it's heavy.
        // We will attempt to send it as a part.

        const prompt = "Analyze this video. Detect electrical appliances. Determine if they appear old/inefficient or modern. Estimate the wattage gap between the detected item and a 5-star modern equivalent. Return JSON with: appliances (array of {name, condition, estimatedMoneyLost, recommendation}), and efficiencyScore (0-100). Output ONLY valid JSON.";

        const videoBase64 = await fileToGenerativePart(file);

        const result = await model.generateContent([prompt, videoBase64]);
        const response = await result.response;
        const text = response.text();

        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonString);
    } catch (error) {
        console.error("Error analyzing video:", error);
        throw new Error(error instanceof Error ? error.message : "Failed to analyze video");
    }
};

async function fileToGenerativePart(file: File) {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
}
