import type { StudentInput, AnalysisResult } from './types';

const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;

export async function askGroq(prompt: string): Promise<string> {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama3-70b-8192',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    }),
  });
  const data = await res.json();
  return data.choices[0].message.content;
}

export async function askGemini(prompt: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );
  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

export async function classifyReadiness(text: string) {
  const res = await fetch(
    'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',
    {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${HF_TOKEN}` },
      body: JSON.stringify({
        inputs: text,
        parameters: {
          candidate_labels: ['job ready', 'needs training', 'beginner']
        }
      })
    }
  );
  const data = await res.json();
  return { label: data.labels[0], score: data.scores[0] };
}

export async function analyzeSkillGap(input: StudentInput): Promise<AnalysisResult> {
  const prompt = `
You are a career coach AI. Analyze this student's employability gap.
Student: ${input.name}
Current Skills: ${input.currentSkills.join(', ')}
Target Roles: ${input.targetRoles.join(', ')}
Experience: ${input.experience}

Respond ONLY with valid JSON, no extra text:
{
  "gapScore": <number 0-100>,
  "topGaps": ["skill1","skill2","skill3","skill4","skill5"],
  "roadmap": "<3-4 sentences personalized learning path>",
  "roleReadiness": {"<role1>": <0-100>, "<role2>": <0-100>},
  "timeToReady": "<e.g. 3-4 months>",
  "prioritySkill": "<single most important skill>"
}`;

  let rawText = '';
  try {
    rawText = await askGroq(prompt);
  } catch {
    rawText = await askGemini(prompt);
  }

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);

  let hf = { label: 'analyzing', score: 0.5 };
  try {
    hf = await classifyReadiness(
      `${input.experience} developer with ${input.currentSkills.join(' ')} targeting ${input.targetRoles[0]}`
    );
  } catch {}

  return { ...parsed, hfLabel: hf.label, hfScore: hf.score };
}