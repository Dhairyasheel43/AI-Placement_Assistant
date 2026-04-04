import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, systemPrompt, type, branch, questionNumber, maxQuestions, action } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    if (action === "evaluate") {
      const evalResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: `You are an interview evaluator. Analyze the interview transcript and provide scores.` },
            ...messages,
            { role: "user", content: "Evaluate this interview. Provide scores for confidence, communication, technical accuracy, and sentiment (0-100 each), plus strengths, improvements, and detailed feedback." },
          ],
          tools: [{
            type: "function",
            function: {
              name: "provide_feedback",
              description: "Provide interview evaluation feedback",
              parameters: {
                type: "object",
                properties: {
                  confidence: { type: "number" },
                  communication: { type: "number" },
                  accuracy: { type: "number" },
                  sentiment: { type: "number" },
                  overall: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  improvements: { type: "array", items: { type: "string" } },
                  detailed: { type: "string" },
                },
                required: ["confidence", "communication", "accuracy", "sentiment", "overall", "strengths", "improvements", "detailed"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "provide_feedback" } },
        }),
      });

      if (!evalResponse.ok) {
        const status = evalResponse.status;
        if (status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (status === 402) return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        throw new Error("AI evaluation failed");
      }

      const evalData = await evalResponse.json();
      const toolCall = evalData.choices?.[0]?.message?.tool_calls?.[0];
      let feedback = { confidence: 50, communication: 50, accuracy: 50, sentiment: 50, overall: 50, strengths: [], improvements: [], detailed: "Evaluation completed." };
      if (toolCall?.function?.arguments) {
        try { feedback = JSON.parse(toolCall.function.arguments); } catch {}
      }
      return new Response(JSON.stringify({ feedback }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Regular interview message
    const sysPrompt = systemPrompt || (type === "technical"
      ? `You are a senior technical interviewer for ${branch || "Engineering"}. Ask adaptive questions one at a time. Question ${questionNumber || 1} of ${maxQuestions || 8}.`
      : `You are an experienced HR interviewer. Ask behavioral questions one at a time. Question ${questionNumber || 1} of ${maxQuestions || 8}.`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: sysPrompt }, ...(messages || [])],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (response.status === 402) return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error("AI failed");
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message?.content || "I apologize, could you repeat that?";
    return new Response(JSON.stringify({ message }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("ai-interview error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
