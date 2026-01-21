
# Technical Findings

- **DNA Drift**: Found that Gemini 3 Flash can sometimes "marketing-ify" technical products too much. Solved by implementing "Chain of Verification" instructions in the system prompt.
- **Human-in-the-Loop**: Added manual DNA editing capability. In production use-cases, users often need to tweak 10-15% of the AI's extraction to match their exact brand voice.
- **Grounding Confidence**: Using `googleSearch` grounding is effective, but for internal tools (linkfolio-ai), it needs specific instructions to look for the "Developer Experience" (DX) over consumer-facing UI features.
