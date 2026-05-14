const Groq = require('groq-sdk');
require('dotenv').config({ path: 'c:/Users/HP/Documents/BudGi-production/server/.env' });

async function test() {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  try {
    const res = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: 'test' }, { role: 'user', content: 'hello' }],
      tools: [{
        type: 'function',
        function: {
          name: 'create_budget',
          description: 'Set a new monthly budget',
          parameters: {
            type: 'object',
            properties: { category: { type: 'string' } },
            required: ['category']
          }
        }
      }],
      tool_choice: 'auto'
    });
    console.log("SUCCESS:", res.choices[0].message);
  } catch (err) {
    console.error("ERROR:", err.message);
    if (err.error) console.error("Details:", err.error);
  }
}
test();
