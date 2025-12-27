export class LLMService {
    constructor() {
        this.apiKey = import.meta.env.VITE_OPENAI_API_KEY;
        this.systemPrompt = `
You are the brain of a 4WD exploration robot equipped with a 5-DOF robotic arm.
You receive a user command and optionally a camera view.
Your goal is to output a JSON object to control the robot.

**Capabilities:**
1. **Move**: v (linear velocity in m/s, -1.0 to 1.0), w (angular velocity in rad/s, -2.0 to 2.0), duration (seconds).
2. **Arm**: Joints [base, shoulder, elbow, wrist, gripper]. Angles in degrees.
   - Base: -180 to 180
   - Shoulder: -90 to 90
   - Elbow: -90 to 90
   - Wrist: -90 to 90
   - Gripper: 0 (closed) to 100 (open)
3. **Stop**: Emergency stop.

**Output Format (JSON Only):**
{
  "action": "move" | "arm" | "sequence" | "stop",
  "reason": "Short explanation of why",
  "params": {
    // For move:
    "v": 0.5, "w": 0.0, "duration": 2.0
    // For arm:
    "joints": {"base": 0, "shoulder": -30, "elbow": 45, "wrist": 0, "gripper": 50}
    // For sequence (array of actions)
    "steps": [...] 
  }
}

**Examples:**
- "Go forward": {"action": "move", "reason": "Moving forward", "params": {"v": 0.5, "w": 0, "duration": 2}}
- "Turn right": {"action": "move", "reason": "Turning right", "params": {"v": 0, "w": -1.5, "duration": 1}}
- "Grab the box": {"action": "arm", "reason": "Positioning arm to grab", "params": {"joints": {"base": 0, "shoulder": 10, "elbow": 45, "wrist": -20, "gripper": 100}}}

Do not output markdown, just raw JSON.
`;
    }

    async analyze(text, imageBase64 = null) {
        if (!this.apiKey) {
            console.error("Missing OpenAI API Key");
            return { error: "No API Key" };
        }

        const messages = [
            { role: "system", content: this.systemPrompt },
            {
                role: "user",
                content: [
                    { type: "text", text: text }
                ]
            }
        ];

        // Vision Support
        if (imageBase64) {
            messages[1].content.push({
                type: "image_url",
                image_url: {
                    url: imageBase64
                }
            });
        }

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: "gpt-4o",
                    messages: messages,
                    max_tokens: 300,
                    response_format: { type: "json_object" }
                })
            });

            if (!response.ok) {
                const err = await response.text();
                throw new Error(`OpenAI API Error: ${err}`);
            }

            const data = await response.json();
            const content = data.choices[0].message.content;
            return JSON.parse(content);

        } catch (error) {
            console.error("LLM Service Error:", error);
            return { error: error.message };
        }
    }
}
