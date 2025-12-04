import { GoogleGenAI } from "@google/genai";
import { ReportData, ProjectInfo, Building, SystemChecklist, ChecklistItem } from "./types";
import { SYSTEMS } from "./constants";

export async function analyzeProjectData(
  textInput: string,
  files: File[],
  currentData: ReportData
): Promise<Partial<ReportData>> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare the prompt context with system definitions so the model knows the structure
  const systemStructure = SYSTEMS.map(sys => ({
    id: sys.id,
    name: sys.name,
    items: sys.items
  }));

  const systemPrompt = `
    You are a professional Fire Safety Inspection Report assistant for Henan Province, China.
    Your task is to analyze the provided materials (images and text) to extract project information and populate the report data structure.

    ### CRITICAL INSTRUCTIONS:
    1. **Extraction Source**: Analyze ALL provided images and text. Images might include design descriptions, floor plans, on-site photos, or fire safety facility lists. Combine information from all sources.
    2. **Checklist & Introduction Consistency (MANDATORY)**: 
       - The "Project Introduction" (工程简介) content must EXACTLY correspond to the presence of systems in the checklist.
       - If a system exists in the checklist with valid values, the Introduction MUST describe it.
       - If a system is NOT found or NOT applicable, the Introduction section for that system must say "本工程不涉及该内容" or similar, AND the checklist items for that system must have their 'situation' set to "\\".
    3. **Marking Irrelevant Items**:
       - If an item is NOT involved, NOT required, or NOT applicable for this specific project (e.g., "Fire Elevator" in a low-rise building, or "Gas Extinguishing" where none exists), you MUST set the 'situation' field to exactly "\\".
       - Do NOT invent data for missing systems.
    4. **Tone**: Use professional engineering terminology (Chinese).
    5. **Format**: Return ONLY a JSON object.

    ### DATA STRUCTURE (Target JSON Schema):
    {
      "info": {
        "projectName": "...",
        "projectAddress": "...",
        "constructionUnit": "...",
        "designUnit": "...",
        "riskCategory": "...",
        "introOverview": "...",
        "introClass": "...",
        "introLayout": "...",
        "introRoad": "...",
        "introPlan": "...",
        "introWall": "...",
        "introDecor": "...",
        "introSmoke": "...",
        "introEscape": "...",
        "introFacility": "..."
      },
      "buildings": [
        {
          "name": "...",
          "structure": "...",
          "usage": "...",
          "fireRating": "...",
          "floorsUp": "...",
          "floorsDown": "...",
          "height": "...",
          "areaUp": "..."
        }
      ],
      "checklists": {
        "sys_1": {
          "items": [
             { "label": "建筑类别", "situation": "...", "value": "pass" | "fail" | null },
             ...
          ]
        },
        ...
      }
    }

    Reference System Structure (IDs and Items):
    ${JSON.stringify(systemStructure, null, 2)}
  `;

  let parts: any[] = [{ text: systemPrompt }];

  if (textInput && textInput.trim().length > 0) {
    parts.push({ text: `User Input Text:\n${textInput}` });
  }

  if (files && files.length > 0) {
    try {
      const imagePromises = files.map(async (file) => {
        const base64 = await fileToBase64(file);
        return {
          inlineData: {
            mimeType: file.type,
            data: base64
          }
        };
      });
      const imageParts = await Promise.all(imagePromises);
      parts.push(...imageParts);
      parts.push({ text: "Extract information from these images." });
    } catch (err) {
      console.error("Error processing images:", err);
      throw new Error("Failed to process uploaded images.");
    }
  }

  if (parts.length === 1) {
     // Only system prompt exists
     throw new Error("No input provided (text or images).");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Analysis Error:", error);
    throw error;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove Data-URL declaration (e.g. "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}