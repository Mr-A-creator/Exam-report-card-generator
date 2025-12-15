import { GoogleGenAI, Type } from "@google/genai";
import { Student, Subject, GradingRule } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateStudentRemark = async (
  student: Student,
  subjects: Subject[],
  totalPercentage: number,
  grade: string,
  gradePoint: number
): Promise<string> => {
  try {
    const ai = getClient();
    
    // Construct a context string for the prompt
    const performanceDetails = subjects.map(sub => {
      const m = student.marks[sub.id] || { theory: 0, practical: 0 };
      const score = m.theory + m.practical;
      const max = sub.theoryMax + sub.practicalMax;
      const percentage = max > 0 ? (score / max) * 100 : 0;
      return `${sub.name}: ${score}/${max} (${percentage.toFixed(1)}%)`;
    }).join(", ");

    const prompt = `
      Write a concise, encouraging, and professional report card remark for a student named ${student.name}.
      
      Performance Data:
      - Overall Percentage: ${totalPercentage.toFixed(2)}%
      - Overall Grade: ${grade}
      - Overall Grade Point: ${gradePoint}
      - Subject Breakdown: ${performanceDetails}
      
      Instructions:
      - Highlight strengths.
      - Gently mention areas for improvement if any scores are low.
      - Keep it under 40 words.
      - Use a teacher's tone.
      - Do not include the numeric scores in the text, focus on qualitative feedback.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating remark:", error);
    return "Remark generation unavailable.";
  }
};

export const analyzeClassPerformance = async (
  students: Student[],
  subjects: Subject[]
): Promise<{ summary: string; recommendations: string[] }> => {
  try {
    const ai = getClient();
    
    // Anonymized data for analysis
    const classData = students.map(s => {
      const marks = subjects.map(sub => {
        const m = s.marks[sub.id] || { theory: 0, practical: 0 };
        return `${sub.name}: ${m.theory + m.practical}`;
      }).join(", ");
      return `Student ID ${s.id}: ${marks}`;
    }).join("\n");

    const prompt = `
      Analyze the following class performance data:
      ${classData}

      Provide a JSON response with:
      1. 'summary': A brief paragraph (max 60 words) summarizing overall class performance trends.
      2. 'recommendations': An array of strings (3-5 items) suggesting teaching strategies or focus areas based on the data.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error analyzing class:", error);
    return { summary: "Analysis unavailable.", recommendations: [] };
  }
};