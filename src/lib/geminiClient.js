import { GoogleGenerativeAI } from "@google/generative-ai";

// Create proxy client wrapper that delegates API calls to local Vite server middleware
const createProxyClient = () => {
  return {
    getGenerativeModel: ({ model, generationConfig }) => {
      return {
        generateContent: async (contents) => {
          const response = await fetch("/api/gemini/generate", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ model, generationConfig, contents })
          });
          if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || "Gemini Proxy API error");
          }
          const data = await response.json();
          return {
            response: {
              text: () => data.text
            }
          };
        },
        embedContent: async (content) => {
          const response = await fetch("/api/gemini/embed", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ model, content })
          });
          if (!response.ok) {
            const err = await response.json();
            throw new Error(err.message || "Gemini Proxy API error");
          }
          const data = await response.json();
          return {
            embedding: {
              values: data.values
            }
          };
        }
      };
    }
  };
};

// Force secure proxy client on the client-side
const geminiAI = createProxyClient();

/**
 * Creates a Gemini client dynamically.
 * Always defaults to the secure proxy client wrapper.
 */
export const getGeminiClient = (apiKey) => {
  return createProxyClient();
};

export { geminiAI };
