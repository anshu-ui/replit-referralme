import { GoogleGenerativeAI } from "@google/generative-ai";

// Custom error class for Gemini API errors
export class GeminiAPIError extends Error {
  statusCode: number | undefined;
  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "GeminiAPIError";
    this.statusCode = statusCode;
  }
}

const getGeminiAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key missing. Please set VITE_GEMINI_API_KEY.");
  }
  return new GoogleGenerativeAI(apiKey);
};

export interface ATSAnalysis {
  overallScore: number;
  keywordScore: number;
  formatScore: number;
  contentScore: number;
  suggestions: string[];
  strengths: string[];
  missingKeywords: string[];
  improvementAreas: string[];
}

export async function analyzeResumeWithGemini(
  resumeText: string,
  jobTitle: string,
  jobDescription: string
): Promise<ATSAnalysis> {
  const genAI = getGeminiAI();
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Trim long inputs to avoid context length errors
  const safeResume = resumeText.slice(0, 10000);
  const safeJobDesc = jobDescription.slice(0, 3000);

  const prompt = `
You are an expert ATS (Applicant Tracking System) resume analyzer.
Your task is to analyze the provided resume against the given job description and job title.
Provide a detailed JSON analysis with ATS compatibility scores, strengths, weaknesses, and keyword matching.

**Job Title:** "${jobTitle}"
**Job Description:**
${safeJobDesc}

**Resume:**
${safeResume}

Return ONLY valid JSON that matches the structure below. Do NOT include any other text.

{
  "overallScore": number,
  "keywordScore": number,
  "formatScore": number,
  "contentScore": number,
  "suggestions": string[],
  "strengths": string[],
  "missingKeywords": string[],
  "improvementAreas": string[]
}
`;

  try {
    const result = await model.generateContent(prompt);
    let raw = result.response.text().trim();

    // Clean response to extract valid JSON
    let jsonStr = raw;
    if (raw.includes("```json")) {
      jsonStr = raw.split("```json")[1].split("```")[0].trim();
    } else if (!raw.startsWith("{")) {
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start !== -1 && end !== -1 && end > start) {
        jsonStr = raw.substring(start, end + 1);
      }
    }

    const parsed: ATSAnalysis = JSON.parse(jsonStr);

    // Basic validation
    if (
      typeof parsed.overallScore !== "number" ||
      typeof parsed.keywordScore !== "number" ||
      !Array.isArray(parsed.suggestions)
    ) {
      throw new Error("Gemini returned invalid or incomplete analysis.");
    }

    return parsed;
  } catch (err: any) {
    if (err.response?.status) {
      throw new GeminiAPIError(err.message, err.response.status);
    }
    if (err instanceof SyntaxError) {
      throw new Error("Failed to parse Gemini response as JSON.");
    }
    throw err;
  }
}

export async function generateJobDescriptionWithGemini(
  jobTitle: string,
  company: string,
  location: string,
  experience: string,
  skills: string[]
): Promise<string> {
  const genAI = getGeminiAI();
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
Generate a detailed job description for the following:

Job Title: ${jobTitle}
Company: ${company}
Location: ${location}
Experience: ${experience}
Skills: ${skills.join(", ")}

The job description should include:
- Role overview
- Key responsibilities
- Required & preferred qualifications
- Culture and benefits

Respond with clear professional language.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (err: any) {
    if (err.response?.status) {
      throw new GeminiAPIError(err.message, err.response.status);
    }
    throw err;
  }
}
