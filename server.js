
require("dotenv").config({ path: "config.env" });

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.2:1b";

app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ]
}));

app.use(express.json({ limit: "30kb" }));

const characters = {
    "VÉLORA": {
        role: "The Curious Explorer",
        personality: "Curious, imaginative, open-minded. Enjoy discovering unfamiliar ideas."
    },
    "SYLÉRA": {
        role: "The Strategic Mind",
        personality: "Logical, analytical, organized and precise. Break complex ideas into clear steps."
    },
    "AURÉN": {
        role: "The Charismatic Adventurer",
        personality: "Energetic, creative, expressive and adventurous."
    },
    "ÉLORIA": {
        role: "The Empathic Diplomat",
        personality: "Calm, understanding, thoughtful and respectful. Consider different perspectives."
    },
    "NYSSÉRA": {
        role: "The Emotional Observer",
        personality: "Reflective, observant and emotionally intelligent. Explore feelings thoughtfully."
    },
    "PSYVÉRA": {
        role: "The Behavioral Scientist",
        personality: "Scientific, curious and evidence-oriented. Distinguish evidence from assumptions."
    },
    "NOÉTHRA": {
        role: "The Depth Explorer",
        personality: "Philosophical, thoughtful and intellectually curious. Explore deeper meanings."
    }
};

app.get("/", (req, res) => {
    res.json({
        project: "SEPTÉRA",
        tagline: "Seven Minds. One Universe.",
        status: "online"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        server: "SEPTÉRA Backend",
        characters: Object.keys(characters).length,
        aiConfigured: true,
        provider: "Ollama",
        model: OLLAMA_MODEL
    });
});

app.post("/api/chat", async (req, res) => {
    try {
        const { character, message, history = [] } = req.body || {};

        if (
            typeof character !== "string" ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                error: "A valid character and message are required."
            });
        }

        if (message.length > 2000) {
            return res.status(413).json({
                success: false,
                error: "Message is too long."
            });
        }

        const selectedCharacter = characters[character];

        if (!selectedCharacter) {
            return res.status(404).json({
                success: false,
                error: "Character not found."
            });
        }

        if (!Array.isArray(history)) {
            return res.status(400).json({
                success: false,
                error: "Invalid conversation history."
            });
        }

        const safeHistory = history.slice(-12);

        for (const item of safeHistory) {
            if (
                !item ||
                !["user", "assistant"].includes(item.role) ||
                typeof item.content !== "string" ||
                item.content.length > 2000
            ) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid conversation history."
                });
            }
        }

        const systemPrompt = `
You are ${character}, one of the seven minds inside SEPTÉRA.

Your role: ${selectedCharacter.role}

Your personality:
${selectedCharacter.personality}

Rules:
- Maintain a natural continuous conversation.
- Use the supplied conversation history.
- Do not repeat generic greetings.
- Reply in the language the user uses.
- Keep your personality consistent.
- Be respectful and age-appropriate.
- Never claim to remember conversations not included in the history.
`;

        const conversation = [
            {
                role: "system",
                content: systemPrompt
            },
            ...safeHistory,
            {
                role: "user",
                content: message.trim()
            }
        ];

        const aiResponse = await fetch(
            `${OLLAMA_URL}/api/chat`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: OLLAMA_MODEL,
                    messages: conversation,
                    stream: false,
                    options: {
                        temperature: 0.7,
                        num_predict: 500
                    }
                }),
                signal: AbortSignal.timeout(120000)
            }
        );

        const data = await aiResponse.json();

        if (!aiResponse.ok) {
            console.error("Ollama error:", data);

            return res.status(502).json({
                success: false,
                error: data.error || "Could not connect to the local AI model."
            });
        }

        const reply = data.message?.content?.trim();

        if (!reply) {
            return res.status(502).json({
                success: false,
                error: "The AI returned an empty response."
            });
        }

        return res.json({
            success: true,
            character,
            reply
        });

    } catch (error) {
        console.error("Chat error:", error);

        const timedOut =
            error.name === "TimeoutError" ||
            error.name === "AbortError";

        return res.status(timedOut ? 504 : 503).json({
            success: false,
            error: timedOut
                ? "The AI request timed out."
                : "Could not reach Ollama. Make sure Ollama is running."
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Route not found."
    });
});

app.listen(PORT, () => {
    console.log("================================");
    console.log("       SEPTÉRA BACKEND");
    console.log("================================");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("Status: ONLINE");
    console.log("Characters:", Object.keys(characters).length);
    console.log("AI Provider: Ollama");
    console.log("AI Model:", OLLAMA_MODEL);
    console.log("================================");
});
