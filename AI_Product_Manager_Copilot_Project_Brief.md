# AI Product Manager Copilot
## Project Brief for Student Teams

---

## 1. Why This Project Exists

Product Managers sit in the middle of a constant flood of input: customer reviews, support tickets, feature requests, analytics reports, sales calls, meeting transcripts. As a company grows, this volume grows faster than any person can read. The result is predictable: loud customers get heard over representative ones, recurring problems hide in thousands of tickets, and prioritization turns into gut feeling plus whoever argued best in the last meeting.

On top of the analysis, PMs spend a large share of their time turning decisions into documents: PRDs, user stories, acceptance criteria, roadmaps, executive summaries.

This project asks: **can Generative AI act as a copilot that reads everything, surfaces what matters, and drafts the paperwork, while the PM stays in charge of the decisions?**

Note the word *copilot*. The system should make a PM faster and better informed, not replace their judgment. Whether a PM can trust what the system tells them is the central challenge of this project.

---

## 2. What You're Building, In Plain Terms

The ten modules in the project description fit into a simple story. We describe *what* each part must do; *how* is your team's job.

### Foundation
- **User Authentication and Workspace Management**: people sign in and work inside a workspace (a product, a team, a project) that keeps its data separate from others.

### Stage 1: Understand (bring the data in and make sense of it)
- **Customer Feedback and Support Ticket Ingestion**: get messy, real-world text (reviews, tickets, feature requests, transcripts) into the system.
- **Product Analytics Data Integration**: bring in the numbers (usage, funnels, retention, ticket volume) so that opinions can be checked against behavior.
- **Feedback Classification and Theme Extraction Engine**: turn thousands of individual comments into a manageable set of themes and pain points.
- **Feature Request Aggregation**: recognize that 40 differently worded requests are really the same ask, and count them.

### Stage 2: Decide (reason about what to do)
- **AI-Based Prioritization and Impact Analysis**: rank opportunities using configurable scoring frameworks and estimate their business impact, with reasoning a PM can inspect.

### Stage 3: Produce and communicate (turn decisions into artifacts)
- **PRD and User Story Generation**: draft requirement documents, user stories, and acceptance criteria grounded in the evidence.
- **Roadmap Planning and Visualization**: propose what to build when, and show it visually.
- **Conversational Product Intelligence Assistant**: let a PM simply ask questions such as "what are users complaining about most since the last release?"
- **Reporting and Insights Dashboard**: a clear, visual home for the insights, plus executive summaries.

---

## 3. See It Through a Product Manager's Eyes

Before designing anything, do this exercise as a team:

1. Get about 50 to 100 real customer reviews or support tickets (public review datasets work well).
2. Give every team member 30 minutes to act as the PM: read them, group them into themes, decide the top three things to fix, and write a one-page requirement for the top one.
3. Compare results. Where did you agree? Where did you differ? What was tedious? What required real judgment?

What you learn here defines the product: the tedious parts are what the copilot should automate, and the judgment parts are where the human must stay in control.

---

## 4. What Good Output Looks Like

AI output that merely sounds plausible is easy to build and dangerous to rely on. Aim for output a PM could defend in front of their leadership.

- **Insights**: a theme is more than a label. A PM should be able to ask "show me the actual feedback behind this" and see it.
- **Prioritization**: not just a ranked list, but visible reasoning about why item A beats item B, using a framework the PM chose.
- **PRDs and user stories**: specific to this product and this evidence, not generic templates that could describe any app.
- **Roadmaps**: sequencing that reflects priorities and plausible effort, not an arbitrary list of dates.

If a reviewer reads your PRD and can't tell which customer problem it came from, it isn't good enough.

---

## 5. Explicitly Out of Scope (For This Brief)

We are intentionally **not** telling you:
- Which LLMs, embedding approaches, or frameworks to use
- Which technology stack to build the application with
- How to structure the data pipeline, database, or prompts
- How to detect themes or cluster requests
- How to calculate impact or priority scores
- How the dashboard and conversational assistant should be built

These are the core design decisions your team owns, and the quality of your reasoning here is part of what is evaluated.

---

## 6. Questions Your Team Should Answer Before You Start Building

1. How do you tell a real theme (many users, same problem) from one very vocal customer?
2. If the AI writes a PRD claiming "users want dark mode," how will anyone verify that claim against the source feedback? What stops the system from inventing evidence?
3. Feedback and analytics sometimes disagree (users *say* they want X but behavior shows they never use X). Which one does your system trust, and how does it communicate the conflict?
4. How will you know your theme extraction is *accurate*? You will need some kind of ground truth. Where does it come from?
5. A PM disagrees with your priority ranking. What can they change, and what happens to the results?
6. How will you judge whether a generated PRD is *good*, since there is no single right answer?
7. What happens with duplicates, spam, sarcasm, multilingual text, and feedback containing personal information?

If your team can give thoughtful answers, you are ready to start designing.

---

## 7. What Success Looks Like

By the end, a PM should be able to:
- Load a body of customer feedback and product data into a workspace
- See the main pain points and trends, with the evidence behind each
- Review a ranked set of feature opportunities and understand why they are ranked that way
- Generate a PRD, user stories, and acceptance criteria for a chosen feature
- View a proposed roadmap and an executive summary
- Ask follow-up questions in plain language and get grounded answers

### How you will be evaluated
- Accuracy of customer insight extraction and pain-point identification
- Quality and relevance of generated PRDs, user stories, and specifications
- Effectiveness of prioritization and roadmap recommendations
- Usability of dashboards, visualizations, and the conversational interface
- Completeness of implementation, documentation, testing, and final presentation

---

## 8. Timeline Checkpoints

Four milestones over 8 weeks, with roughly 10 hours of effort per milestone as set out in the project description.

| Milestone | Weeks | Focus |
|---|---|---|
| 1 | 1-2 | Understand the PM workflow, define requirements, design the system, and get feedback data flowing in and cleaned |
| 2 | 3-4 | Theme and pain-point extraction, feature request clustering, insight dashboards, and validating their accuracy |
| 3 | 5-6 | PRD, user story, and acceptance criteria generation, configurable prioritization, and the conversational interface |
| 4 | 7-8 | Roadmap planning, executive summaries, testing and quality evaluation, documentation, and the final demo |

**A word on scope:** ten modules in roughly 40 hours is ambitious. Don't try to do everything at the same depth. A smaller system whose insights are accurate and traceable is far more valuable than a wide one that produces confident nonsense. Agree early on what is essential, what is nice to have, and what you will leave out.

---

## 9. Suggested Way to Start

1. Do the PM exercise in Section 3 with real data
2. Answer the design questions in Section 6 in writing
3. Decide your essential scope before writing any code
4. Build the thinnest end-to-end version first (feedback in, themes out, one generated PRD) and then deepen each stage
5. Create a small hand-labeled test set early, so you can measure quality instead of guessing

Good luck. The best teams treat this as a trust problem as much as a technical one.
