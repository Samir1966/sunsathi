import { GoogleGenerativeAI } from "@google/generative-ai";

import fs from 'fs';

const API_KEY = "AIzaSyAVCY2TKGS5NrV4WU-ta3wxmJJwZEs3x0c";

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        fs.writeFileSync('models_list.json', JSON.stringify(data, null, 2));
        console.log("Models written to models_list.json");
    } catch (error) {
        console.error("Error listing models:", error);
    }
}

listModels();
