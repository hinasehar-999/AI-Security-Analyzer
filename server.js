const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const OpenAI = require("openai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

app.post("/analyze", async (req, res) => {
  try {
    const { text } = req.body;

   const prompt = `
You are an experienced Cyber Security Analyst.

Analyze the following security data professionally.

Provide the report using exactly this structure.

==================================================

AI SECURITY ANALYSIS REPORT

1. Data Type

2. Target Information
- IP Address
- Domain/URL
- Operating System
- Services (if available)

3. Security Findings
List all vulnerabilities detected.

4. Risk Assessment
Risk Level:
Threat Score (0-100):
Severity:

5. Possible Attacks
Explain what attacks could be performed if these vulnerabilities exist.

6. Recommendations
Provide practical mitigation steps.

7. Executive Summary
Summarize the overall security posture in 3-5 sentences.

==================================================

Rules:
- Return clean plain text only.
- Do not use Markdown.
- Keep the report professional.
- If information is unavailable, write "Not Detected".

Security Data:

Data:
${text}

Return the response in clean plain text.
Do NOT use Markdown.
Do NOT use **, ##, ---, or bullet formatting.
Use simple numbered headings only.

`;

    const completion = await client.chat.completions.create({
  model: "meta-llama/llama-3.2-3b-instruct:free",

  max_tokens: 500,

  temperature: 0.3,

  messages: [
    {
      role: "user",
      content: prompt,
    },
  ],
});

console.log(JSON.stringify(completion, null, 2));

    res.json({
      result: completion.choices[0].message.content,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      result: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
