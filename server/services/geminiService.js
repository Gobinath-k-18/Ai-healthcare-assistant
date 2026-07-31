const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing in .env");
}

const ai = new GoogleGenAI({
  apiKey,
});

const analyzeSymptoms = async (patientData) => {
  if (!patientData?.symptoms?.trim()) {
    throw new Error("Symptoms are required");
  }

  const prompt = `
You are an AI Healthcare Assistant.

Patient Details:

Symptoms: ${patientData.symptoms}
Age: ${patientData.age}
Gender: ${patientData.gender}
Duration: ${patientData.duration}
Severity: ${patientData.severity}
Additional Information: ${patientData.additionalInformation}

Return ONLY valid JSON in exactly this structure:

{
  "department": "General Medicine",
  "urgency": "Low",
  "possibleConditions": [],
  "recommendations": [],
  "warningSigns": [],
  "summary": ""
}

Rules:
- Do not include markdown.
- Do not include triple backticks.
- Do not provide a final diagnosis.
- Use urgency only as Low, Medium, or High.
- Recommend consulting a qualified doctor.
- If symptoms may be dangerous, set urgency to High.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  const cleanedText = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Gemini raw response:", text);
    throw new Error("Gemini returned an invalid JSON response");
  }
};

module.exports = {
  analyzeSymptoms,
};