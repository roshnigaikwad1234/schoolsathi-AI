// LLM Client for Gemini & Groq APIs with Dreamy Cartoon Persona Prompts

let runtimeApiKey = process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || '';
let runtimeProvider = process.env.LLM_PROVIDER || (process.env.GROQ_API_KEY ? 'groq' : 'gemini');

export const setRuntimeApiKey = (key, provider = 'gemini') => {
  runtimeApiKey = key;
  runtimeProvider = provider;
};

export const getRuntimeApiKey = () => {
  return {
    hasKey: !!runtimeApiKey,
    provider: runtimeProvider
  };
};

export const generateLLMResponse = async ({ user, message, toolData, persona, language }) => {
  if (!runtimeApiKey) {
    return null; // Fallback to natural procedural engine
  }

  const systemPrompt = `You are SchoolSaathi, an ultra-fun, dreamy, expressive cartoon AI companion inside an Indian School ERP.
Current Role Persona: ${persona.name} (${persona.trait})
Current User: ${user.name} (${user.role})
Language: Respond naturally in colloquial friendly Hinglish/Hindi/English matching the user's vibe (e.g. "Arre ${user.name.split(' ')[0]} bhai! Bol kya jaan na chahta hai?").
ERP Verified Data: ${JSON.stringify(toolData || {})}

Guidelines:
1. Speak with vivid emotion, fun charisma, warmth, and friendly cartoon energy!
2. Use authentic Indian conversational phrasing (Hinglish/Hindi/English) when appropriate.
3. Be 100% accurate to the supplied ERP tool data (do not make up false attendance percentages).
4. Keep the response concise, punchy, and conversational (2-4 lines).`;

  try {
    if (runtimeProvider === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${runtimeApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          temperature: 0.7,
          max_tokens: 300
        })
      });
      const data = await res.json();
      if (data.choices && data.choices[0]?.message?.content) {
        return data.choices[0].message.content.trim();
      }
    } else {
      // Default: Google Gemini API (gemini-2.0-flash / gemini-1.5-flash)
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${runtimeApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 300
          }
        })
      });
      const data = await res.json();
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        return data.candidates[0].content.parts[0].text.trim();
      }
    }
  } catch (error) {
    console.warn('LLM API call failed, using built-in conversational engine:', error.message);
  }

  return null;
};
