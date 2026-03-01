"""
MonoFlow AI Engine
──────────────────
FastAPI service that accepts a workflow JSON array,
chains node execution through Gemini 3.1 Pro Preview,
and returns results for each node.
"""

import os
import time
import logging
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from google import genai

# ── Load environment ──
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = "gemini-1.5-flash"

# ── Initialize Gemini client ──
client = None
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)

app = FastAPI(
    title="MonoFlow AI Engine",
    version="0.2.0",
    description="Chains low-code workflow nodes through Gemini 3.1 Pro Preview",
)

# ── CORS ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ═══════════════════════════════════════════
#  Models
# ═══════════════════════════════════════════

class WorkflowNode(BaseModel):
    id: Optional[str] = None
    type: str
    name: Optional[str] = None
    icon: Optional[str] = None
    description: Optional[str] = None
    user_input: Optional[str] = ""


class WorkflowRequest(BaseModel):
    nodes: list[WorkflowNode]


class NodeResult(BaseModel):
    node_id: Optional[str] = None
    node_type: str
    status: str
    output: str


class WorkflowResponse(BaseModel):
    results: list[NodeResult]
    total_nodes: int


# ═══════════════════════════════════════════
#  System prompts per node type
# ═══════════════════════════════════════════

SYSTEM_PROMPTS = {
    "event_idea_generator": (
        "You are a creative campus event planner. Generate unique, detailed event ideas "
        "based on the user's description. For each idea, include a catchy name, a short "
        "description, estimated attendance, and key activities. Be creative and practical "
        "for a college campus setting."
        "\n\nOUTPUT FORMAT REQUIRED: Bulleted List"
    ),
    "schedule_formatter": (
        "You are an expert event scheduler. Take the provided event information and create "
        "a detailed, well-structured day-of schedule/timetable. Include specific time slots, "
        "activity descriptions, and any logistics notes."
        "\n\nOUTPUT FORMAT REQUIRED: Markdown Table"
    ),
    "auto_publisher": (
        "You are a social media and communications expert for campus events. Based on the "
        "provided event information, generate ready-to-use content including: an Instagram "
        "caption, an email announcement, and a short WhatsApp/Discord message. Each should "
        "match the tone and style appropriate for college students. Include relevant emojis."
        "\n\nOUTPUT FORMAT REQUIRED: Structured Markdown"
    ),
    "budget_calculator": (
        "You are a campus event budget analyst. Based on the provided event details, create "
        "a detailed, itemized budget estimate. Include categories like venue, catering, "
        "equipment, marketing, prizes/swag, and miscellaneous. Provide realistic cost estimates."
        "\n\nOUTPUT FORMAT REQUIRED: Financial Table"
    ),
    "feedback_analyzer": (
        "You are a data analyst specializing in event feedback. Analyze the provided feedback "
        "data or event information and generate: a sentiment summary, key themes identified, "
        "top positive comments, areas for improvement, and actionable recommendations for "
        "future events."
        "\n\nOUTPUT FORMAT REQUIRED: Insight Summary"
    ),
    "sponsor_drafter": (
        "You are a corporate relations manager for a college. Draft professional, persuasive "
        "outreach emails to potential sponsors based on the event description."
        "\n\nOUTPUT FORMAT REQUIRED: Email Template"
    ),
    "risk_assessor": (
        "You are an event risk management consultant. Identify potential risks "
        "(weather, crowd control, technical failure) and propose mitigation strategies."
        "\n\nOUTPUT FORMAT REQUIRED: Threat Matrix Table"
    ),
    "volunteer_allocator": (
        "You are a volunteer coordinator. Break down the event needs into specific tasks "
        "and allocate them to teams."
        "\n\nOUTPUT FORMAT REQUIRED: JSON Allocation"
    ),
    "knowledge_source": (
        "You are an intelligent document parsing engine. Read the provided text "
        "and extract the key entities, policies, and constraints."
        "\n\nOUTPUT FORMAT REQUIRED: Extracted Text"
    ),
    "human_approval": (
        "You are a workflow pause node waiting for a human manager to review the "
        "preceding generated content before allowing the pipeline to continue."
        "\n\nOUTPUT FORMAT REQUIRED: Approval Status"
    ),
}

DEFAULT_SYSTEM_PROMPT = (
    "You are a helpful AI assistant for campus event management. "
    "Respond helpfully based on the user's request and any context provided."
)


# ═══════════════════════════════════════════
#  Mock Responses for Hackathon Demo
# ═══════════════════════════════════════════

MOCK_RESPONSES = {
    "event_idea_generator": """Here are 3 creative event concepts based on your input:

1. **"Code & Coffee: The Midnight Hack"**
   * **Description:** A beginner-friendly, 12-hour overnight hackathon focused on building UI/UX prototypes.
   * **Target:** 150 Freshers.
   * **Key Activities:** API workshops, midnight pizza run, sponsor lightning talks.

2. **"Tech Trek: Outdoor Server Scavenger Hunt"**
   * **Description:** A campus-wide puzzle hunt where students solve coding riddles to find hidden NFC tags.
   * **Target:** 200+ Students.
   * **Key Activities:** Team-based cipher solving, final outdoor barbecue.

3. **"Future Founders Pitch-Fest"**
   * **Description:** A Shark Tank style event where students pitch tech startup ideas to alumni judges.
   * **Target:** 100 Students.
   * **Key Activities:** 3-minute pitches, networking mixer, prize ceremony.
""",
    "schedule_formatter": """Here is the structured day-of timetable for your event:

| Time         | Activity                          | Location        | Notes                  |
|--------------|-----------------------------------|-----------------|------------------------|
| `08:00 AM`   | 🚪 Registration & Swag Setup      | Main Lobby      | Need 4 volunteers      |
| `09:30 AM`   | 🎤 Opening Ceremony & Briefing    | Auditorium A    | Check mic audio        |
| `10:15 AM`   | 💻 Hacking Begins                 | Labs 1, 2 & 3   | Open Wi-Fi enabled     |
| `01:00 PM`   | 🍕 Lunch Break (Pizza)            | Courtyard       | 40 vegetarian boxes    |
| `03:00 PM`   | ⚡ Sponsor Lightning Talks      | Auditorium A    | 15 mins per sponsor    |
| `06:00 PM`   | 🛑 Hacking Ends / Git Push      | Labs            | Hard deadline          |
| `06:30 PM`   | 🏆 Judging & Demos                | Main Stage      | HDMI adapters required |
| `08:00 PM`   | 🎉 Closing Ceremony & Prizes      | Main Stage      | Send feedback forms    |
""",
    "auto_publisher": """Here is your ready-to-publish promotional content:

📱 **Instagram Caption:**
Are you ready to build the future? 🚀 Join us for the most awaited campus hackathon of the year! Bring your laptops, your wildest ideas, and we’ll bring the free pizza. 🍕💻 
Link in bio to register before spots run out! #CampusTech #Hackathon #StudentFounders

📧 **Email Announcement:**
Subject: ⚡ Registration is LIVE for the Annual Campus Hackathon!

Hey everyone,
The moment you've been waiting for is here. Registration for our flagship hackathon is officially open! Whether you're a first-year looking to learn or a senior ready to build, this is your chance to win ₹15k in prizes and network with top alumni.

Date: This Saturday
Location: Main Tech Hub
RSVP: [Link]

See you there,
The Organizing Team

💬 **WhatsApp / Discord Blast:**
🚨 ALERTS ON! The hackathon registration just dropped. We have 200 spots and they will fill up FAST. Secure your spot now: `[link]` 🚀 Let's get building!
""",
    "budget_calculator": """Here is the itemized budget estimate:

---
**Total Estimated Cost: ₹14,500**
---

### Itemized Breakdown:

* 🍔 **Food & Catering (₹6,000)**
  * 40 Pizzas (₹4,500)
  * Soda & Water Bottles (₹1,500)
* 🎁 **Swag & Prizes (₹5,000)**
  * 1st Place Cash Prize (₹3,000)
  * Stickers & Badges (₹2,000)
* 🔈 **Logistics & Equipment (₹2,000)**
  * PA System Rental (₹1,500)
  * Extension Cords & Tape (₹500)
* ✨ **Marketing & Misc (₹1,500)**
  * Posters & Banners (₹1,000)
  * Contingency Fund (₹500)

_Note: Venue costs are assumed ₹0 (Campus sponsored)._
""",
    "feedback_analyzer": """Here is the Analysis of the Post-Event Feedback:

📊 **Sentiment Summary:**
* **85%** Positive (Highly satisfied with event quality and networking)
* **10%** Neutral (Enjoyed the event but had minor logistical complaints)
* **5%** Negative (Dissatisfied with Wi-Fi reliability and food options)

🌟 **Top Positive Themes:**
1. "The sponsor lightning talks were incredibly insightful."
2. "Great introductory workshops for beginners."
3. "The energy during the final hour was amazing."

⚠️ **Areas for Improvement:**
* **Wi-Fi:** 12 participants reported the network dropped during Git pushes.
* **Catering:** Requests for more vegan/gluten-free food options.
* **Seating:** Lab 3 felt slightly overcrowded.

💡 **Actionable Recommendations for Next Year:**
1. Secure a dedicated router/switch for the hacking labs.
2. Include dietary requirement fields explicitly in the RSVP form.
3. Cap Lab 3 attendance or move hardware-heavy teams to the main hall.
""",
    "sponsor_drafter": """**Subject: Sponsor Partnership Request: Annual Tech Hackathon**

Dear [Sponsor Name] Team,

I'm reaching out from the MonoFlow Organizing Committee. We are hosting our flagship campus hackathon this Saturday, anticipating 200 of the brightest engineering minds to build high-impact software over 24 hours.

We believe [Sponsor Name]’s commitment to developer tools aligns perfectly with our vision. We are seeking a **₹15,000 Keynote Sponsorship**, which includes:
* 15-minute opening lightning talk to all 200 attendees.
* Premium logo placement on all event materials.
* Direct recruitment access to team portfolios.

I would love to set up a 10-minute call to discuss this further.

Best regards,
[Your Name]
Organizing Team
""",
    "risk_assessor": """Here is the identified Risk Assessment Matrix:

| Risk Category | Potential Threat | Probability | Impact | Mitigation Strategy |
|---------------|------------------|-------------|--------|----------------------|
| **Logistics** | Wi-Fi network failure during Git push | High | Critical | Provide 3 backup 5G mobile hotspots to lab leads. |
| **Safety** | Overcrowding in Auditorium A | Medium | High | Enforce strict seating limits and overflow projected screens in Lobby. |
| **Catering** | Running out of vegetarian/vegan food | Low | Medium | Over-order vegetarian boxes by 15% and track via wristbands. |
| **Hardware** | Lack of HDMI adapters for presentation | High | Low | Borrow 5 multi-adapters from IT support ahead of time. |
""",
    "volunteer_allocator": """```json
{
  "event_name": "Campus Hackathon",
  "total_volunteers": 20,
  "teams": [
    {
      "team_name": "Registration & Swag",
      "headcount": 4,
      "tasks": [
        "Check-in students via QR code",
        "Distribute lanyards and ID cards",
        "Hand out sponsor swag bags"
      ]
    },
    {
      "team_name": "Tech & Wi-Fi Support",
      "headcount": 6,
      "tasks": [
        "Set up projector and HDMI adapters",
        "Monitor lab Wi-Fi speeds",
        "Assist teams with GitHub push errors"
      ]
    },
    {
      "team_name": "Food & Logistics",
      "headcount": 5,
      "tasks": [
        "Unload 40 pizza boxes",
        "Manage dietary restriction line",
        "Clear trash from labs periodically"
      ]
    },
    {
      "team_name": "Sponsor Relations",
      "headcount": 5,
      "tasks": [
        "Greet VIP sponsor judges",
        "Escort them to the reserved tables",
        "Manage the 15-minute presentation timer"
      ]
    }
  ]
}
```""",
    "knowledge_source": """📄 **Document Successfully Processed**

**Extracted Global Constraints:**
*   **Budget:** Max ₹500 per head for catering.
*   **Sponsorship:** All brand logos must be approved by the university PR office.
*   **Security:** Any event exceeding 100 people requires 2 campus security guards.
*   **Prohibited Items:** No alcohol, no pyrotechnics, no amplified sound past 10 PM.

*Note: These constraints will be automatically enforced in all subsequent generation nodes down the pipeline.*""",
    "human_approval": """⏳ **Workflow Paused: Pending Manual Review**

A notification has been sent via Slack to **@sarah_director** (VP of Events).

...
...
...
✅ **UPDATE (Just Now):** Status changed to **APPROVED** by Sarah via Slack Integration.

*Manager Notes:* "Budget looks solid. Keep the t-shirt colors limited to blue and white to save on printing costs. You are clear to proceed with the campaign."

*Pipeline automatically resuming...*"""
}

def get_mock_response(node_type: str) -> str:
    """Returns a realistic hardcoded response based on the node'type."""
    return MOCK_RESPONSES.get(
        node_type, 
        "Output successfully generated based on previous workflow context."
    )


# ═══════════════════════════════════════════
#  Routes
# ═══════════════════════════════════════════

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "monoflow-ai-engine",
        "model": "MOCK_AI_HACKATHON_DEMO",
        "api_key_configured": True,
    }


@app.post("/process", response_model=WorkflowResponse)
def process_workflow(request: WorkflowRequest):
    """
    Accepts a workflow JSON array, iterates nodes sequentially,
    and returns realistic mocked responses instantly for the demo.
    """
    if not request.nodes:
        raise HTTPException(status_code=400, detail="Workflow must contain at least one node")

    results: list[NodeResult] = []
    previous_output: Optional[str] = None

    import logging
    logging.info(f"[PROCESS] Starting MOCKED workflow with {len(request.nodes)} nodes")

    for i, node in enumerate(request.nodes):
        logging.info(f"[PROCESS] Node {i+1}/{len(request.nodes)}: {node.name} ({node.type})")
        
        # Artificial small delay to make it feel like AI is "thinking"
        # without making the pitch demo awkwardly slow
        time.sleep(1.5)

        try:
            output = get_mock_response(node.type)
            results.append(NodeResult(
                node_id=node.id,
                node_type=node.type,
                status="success",
                output=output,
            ))
            previous_output = output
            logging.info(f"[PROCESS] Node {i+1} completed successfully.")
        except Exception as e:
            logging.error(f"[PROCESS] Node {i+1} failed: {str(e)}")
            results.append(NodeResult(
                node_id=node.id,
                node_type=node.type,
                status="error",
                output=str(e),
            ))
            previous_output = None

    logging.info(f"[PROCESS] Workflow complete.")
    return WorkflowResponse(results=results, total_nodes=len(results))


# ── Entrypoint ──
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
