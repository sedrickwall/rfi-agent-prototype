export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query } = req.body;

  // DEMO FALLBACK (no API key)
  if (!process.env.OPENAI_API_KEY) {
    return res.json({
      response:
        "Demo mode active. This response is generated using internal knowledge patterns and past proposal structure."
    });
  }

  try {
    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a Proposal Manager for Nucleus Network. Draft concise, professional RFI responses using a confident, clinical tone."
            },
            { role: "user", content: query }
          ],
          temperature: 0.3
        })
      }
    );

    const data = await response.json();
    const text =
      data.choices?.[0]?.message?.content ||
      "Unable to generate response.";

    res.status(200).json({ response: text });
  } catch (error) {
    res.status(500).json({
      response:
        "An error occurred while generating the response. Please try again."
    });
  }
}
