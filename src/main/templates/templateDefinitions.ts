export interface Template {
  id: string;
  name: string;
  category: 'agile' | 'product' | 'general' | 'research';
  description: string;
  icon: string; // emoji
  structure: string; // The template content structure
  previewSections: string[]; // First few sections for preview
}

export const TEMPLATES: Template[] = [
  {
    id: 'blank',
    name: 'Blank Note',
    category: 'general',
    description: 'Start with a blank note',
    icon: '📝',
    structure: '',
    previewSections: ['No structure - just your transcribed content']
  },
  {
    id: 'daily-standup',
    name: 'Daily Standup',
    category: 'agile',
    description: 'Quick daily team sync (15 min max)',
    icon: '🏃',
    structure: `# Daily Standup Notes

**Sprint:** [Sprint Name/Number]
**Team:** [Team Name]
**Date:** [Date]
**Attendees:** [Names]
**Absent:** [Names]

## Team Updates

### [Team Member 1]
- **Yesterday:** [Completed items]
- **Today:** [Planned work]
- **Blockers:** [None / Description]

### [Team Member 2]
- **Yesterday:** [Completed items]
- **Today:** [Planned work]
- **Blockers:** [None / Description]

## Blockers & Dependencies

**Blocker:** [Description]
- **Affecting:** [Who/What is blocked]
- **Owner to resolve:** [Name]
- **ETA:** [When will it be resolved]
- **Status:** [New / In Progress / Resolved]

## Sprint Health Check

- **Sprint Goal Progress:** [On Track / At Risk / Behind]
- **Days Remaining:** [X days]
- **Stories Completed:** [X of Y]
- **Story Points Done:** [X of Y]

## Parking Lot

[Topics needing discussion but not suitable for standup - schedule separate time]

## Announcements

[Team-wide announcements, upcoming meetings/events, process changes]`,
    previewSections: ['Team Updates', 'Blockers & Dependencies', 'Sprint Health Check']
  },
  {
    id: 'one-on-one',
    name: '1:1 Meeting',
    category: 'general',
    description: 'Regular one-on-one with manager or direct report',
    icon: '👥',
    structure: `# 1:1 Meeting Notes

**Date:** [Date]
**Participants:** [Name] / [Name]

## Workload Score

**Score:** [0-10, where 5 is ideal]
**Notes:** [Explain your score - overworked? Extra bandwidth?]

## Project Updates

### [Project 1]
- **Status:** [On track / At risk / Behind]
- **Next step:** [What's next]

### [Project 2]
- **Status:** [Status]
- **Next step:** [What's next]

## Upcoming Priorities

### High Priority
- [Task with ETA]

### Medium Priority
- [Task with ETA]

## Other Updates

- **Team changes:** [Any updates]
- **Business updates:** [Relevant news]
- **PTO:** [Upcoming time off]

## Career Discussion

**Aspirations:** [Career goals and timeline]
**Opportunity areas:** [Skills to develop]
**Feedback:** [Recent feedback or discussion points]

## Action Items

- [ ] [Action item with owner]
- [ ] [Action item with owner]

## Manager's Notes

[Space for manager to add their notes]`,
    previewSections: ['Workload Score', 'Project Updates', 'Career Discussion']
  },
  {
    id: 'sprint-retro',
    name: 'Sprint Retrospective',
    category: 'agile',
    description: 'Continuous improvement after sprint',
    icon: '🔄',
    structure: `# Sprint Retrospective

**Sprint:** [Sprint Name/Number]
**Date:** [Date]
**Team:** [Team Name]
**Facilitator:** [Name]
**Attendees:** [Names]

## 1. Sprint Summary

- **Sprint Goal:** [What we set out to accomplish]
- **Goal Achievement:** [Fully Met / Partially Met / Not Met]
- **Stories Completed:** [X of Y planned]
- **Story Points:** [X of Y committed]
- **Velocity:** [This sprint] vs [Average: X]

## 2. What Went Well ✅

**Win 1:** [Description]
- Why it worked: [Root cause of success]
- Contributed by: [Team member(s)]

**Win 2:** [Description]
- Why it worked: [Root cause]

## 3. What Didn't Go Well ⚠️

**Issue 1:** [Description]
- Impact: [How did this affect the sprint?]
- Root cause: [Why did this happen?]

**Issue 2:** [Description]
- Impact: [Effect on sprint]
- Root cause: [Why?]

## 4. What We Learned 💡

- [Learning 1] → [How we'll apply it]
- [Learning 2] → [How we'll apply it]

## 5. Action Items for Next Sprint

**Action 1:** [Specific improvement to implement]
- Owner: [Name]
- Success criteria: [How we'll know it worked]
- Due: [By when]

**Action 2:** [Specific improvement]
- Owner: [Name]
- Success criteria: [Measurable outcome]

## 6. Previous Action Items Review

- **Action:** [Previous commitment] → **Status:** [Completed / In Progress / Not Started]
- **Outcome:** [What happened?]

## 7. Team Health & Morale

- **Energy Level:** [High / Medium / Low]
- **Collaboration Quality:** [Excellent / Good / Needs Improvement]
- **Morale Trend:** [Improving / Stable / Declining]

## Shoutouts 🎉

- [Name] - [Recognition for contribution]`,
    previewSections: ['What Went Well', 'What Didn\'t Go Well', 'Action Items']
  },
  {
    id: 'user-interview',
    name: 'User Interview',
    category: 'research',
    description: 'Validate decisions and understand user behavior',
    icon: '🎤',
    structure: `# User Interview Notes

**Date:** [Date]
**Participant:** [Name / User ID]
**User Segment:** [Power User / New User / Churned User]
**Interviewer:** [Your Name]
**Interview Type:** [Discovery / Usability / Feedback]

## 1. Research Objectives

**Primary Objective:** [Main question you need answered]

**Secondary Objectives:**
- [Additional question 1]
- [Additional question 2]

## 2. Participant Background

- **How long using product:** [Duration]
- **Usage frequency:** [Daily / Weekly / Monthly]
- **Primary use case:** [What do they mainly use it for?]
- **Technical proficiency:** [Low / Medium / High]
- **Related tools used:** [Competitor products / Adjacent tools]

## 3. Current Behavior & Workflow

### Tasks They Perform

**Task 1:** [How they currently do it]
- Frequency: [How often]
- Time spent: [Duration]

**Task 2:** [How they currently do it]

### Journey Observations

1. [Step 1 in their workflow]
2. [Step 2 in their workflow]
3. [Where they get stuck or frustrated]

## 4. Pain Points & Frustrations

**Pain Point 1:** [Description]
- Severity: [Critical / Major / Minor]
- Frequency: [Every time / Often / Sometimes / Rarely]
- Quote: "[User's exact words]"
- Observed behavior: [What you saw]

**Pain Point 2:** [Description]
- Severity: [Level]
- Quote: "[User's exact words]"

## 5. Delighters & Positive Moments ✨

- [Feature/aspect they love] - "[Quote]"
- [Unexpected positive use case]
- [What keeps them using the product]

## 6. Feature/Concept Feedback

**Concept A:** [Name/Description]
- Initial Reaction: [Positive / Neutral / Negative / Confused]
- Comprehension: [Did they understand it?]
- Perceived Value: [How valuable?]
- Concerns Raised: [Objections or worries]
- Key Quote: "[What they said]"

## 7. Unmet Needs & Requests

**Request:** [What they asked for]
- Underlying need: [The real problem they're trying to solve]
- Priority for them: [How important?]

## 8. Key Insights Summary

### Top 3 Insights
1. [Insight 1]
2. [Insight 2]
3. [Insight 3]

### Patterns Noticed
[Any patterns connecting to other interviews]

### Recommended Actions
[What should we do based on this interview?]

## 9. Raw Notes & Quotes

[Timestamp] - [Raw note]
[Timestamp] - "[Verbatim quote]"`,
    previewSections: ['Research Objectives', 'Pain Points', 'Key Insights']
  },
  {
    id: 'group-meeting',
    name: 'Group Meeting',
    category: 'general',
    description: 'Weekly team meetings with agenda and action items',
    icon: '👔',
    structure: `# [Meeting Name] - Group Meeting Notes

**Date:** [Date]
**Time:** [Start Time] – [End Time]
**Attendees:** [Names]

## Resources
[Wiki pages, project updates, marketing plans, dashboards - add links as needed]

## 1. Meeting Goals / Key Objectives

- [Objective 1 - e.g., Finalize decisions on scope changes]
- [Objective 2 - e.g., Identify blockers for next week's deliverables]

## 2. Agenda Items

### Carried forward from last week:
- ([Person]) [Topic]

### Topics for this week:

**([Person]) [Topic/Discussion Point]**
- ([Responder]) [Response or note]
- ([Responder]) [Additional comment]
- Decision: [What was decided]

**([Person]) [Next Topic]**
- [Discussion notes]
- [Outcomes]

## 3. Action Items

- [ ] [Person] to [action] by [date]
- [ ] [Person] to [action] by [date]

## 4. Risks/Issues Log

**Issue:** [Description]
- Impact: [Potential impact]
- Owner: [Name]
- Mitigation: [Plan]

## 5. Parking Lot

- [Off-topic item to discuss later or offline]
- [Another item that came up but wasn't on agenda]`,
    previewSections: ['Meeting Goals', 'Agenda Items', 'Action Items']
  },
  {
    id: 'competitive-analysis',
    name: 'Competitive Analysis',
    category: 'product',
    description: 'Track competitors and inform product strategy',
    icon: '🎯',
    structure: `# Competitive Analysis Session

**Date:** [Date]
**Competitors Analyzed:** [List]
**Team Members:** [Names]
**Session Type:** [Regular Review / Deep Dive / New Competitor]

## Analysis Focus

**Primary Questions:**
- [What are we trying to learn?]
- [What decisions will this inform?]

## Competitor Overview

### [Competitor 1 Name]

**Positioning:** [How they position themselves]
**Target Market:** [Who they're targeting]
**Pricing:** [Pricing model and tiers]

**Key Features:**
- [Feature 1] - [How it compares to ours]
- [Feature 2] - [How it compares to ours]
- [Feature 3] - [How it compares to ours]

**Strengths:**
- [What they do well]

**Weaknesses:**
- [Where they fall short]

**Recent Updates:**
- [New features or changes]

**Marketing Approach:**
- [How they market themselves]

### [Competitor 2 Name]

[Same structure as above]

## Market Trends Observed

- [Trend 1 - What are multiple competitors doing?]
- [Trend 2]

## Opportunities Identified

**Gap 1:** [Unmet need in market]
- How we could address: [Potential approach]
- Priority: [High / Medium / Low]

**Gap 2:** [Another opportunity]
- How we could address: [Potential approach]

## Threats & Risks

**Threat 1:** [Competitive threat]
- Impact: [Potential impact on us]
- Response needed: [How should we respond?]

## Strategic Insights

### What We Should Do Differently
- [Insight 1]

### What We Should Keep Doing
- [What we're doing well vs. competitors]

### What We Should Stop Doing
- [Things that aren't differentiated]

## Action Items

- [ ] [Person] to [action based on analysis] by [date]
- [ ] [Person] to [action] by [date]`,
    previewSections: ['Competitor Overview', 'Opportunities', 'Strategic Insights']
  },
  {
    id: 'feature-prioritization',
    name: 'Feature Prioritization',
    category: 'product',
    description: 'Balance user value, business value, and effort',
    icon: '⚖️',
    structure: `# Feature Prioritization Session

**Date:** [Date]
**Team:** [Names]
**Framework:** [RICE / Value vs Effort / MoSCoW / Custom]
**Planning Period:** [Q1 2024 / Next Sprint / etc.]

## Features Being Prioritized

### Feature 1: [Feature Name]

**Description:** [What is this feature?]

**User Value:**
- Problem it solves: [User pain point]
- User segment: [Who benefits?]
- Impact: [High / Medium / Low]

**Business Value:**
- Revenue impact: [Potential impact]
- Strategic alignment: [How it supports strategy]
- Metric it moves: [Key metric]

**Effort Estimate:**
- Dev time: [Story points or time]
- Design time: [Estimate]
- Dependencies: [What's needed first]
- Complexity: [High / Medium / Low]

**Priority Score:** [Calculated score if using framework]

**Decision:** [Build Now / Build Later / Don't Build]

### Feature 2: [Feature Name]

[Same structure as above]

### Feature 3: [Feature Name]

[Same structure as above]

## Prioritization Summary

### Must Have (P0)
- [Feature name] - [Why it's critical]

### Should Have (P1)
- [Feature name] - [Why it's important]

### Nice to Have (P2)
- [Feature name] - [Why it's desirable but not urgent]

### Won't Have (This Cycle)
- [Feature name] - [Why it's deprioritized]

## Key Decisions Made

**Decision 1:** [What was decided]
- Rationale: [Why]
- Trade-offs: [What we're giving up]

**Decision 2:** [What was decided]
- Rationale: [Why]

## Open Questions

- [ ] [Question that needs answering before final decision]
- [ ] [Another question]

## Next Steps

- [ ] [Person] to [action] by [date]
- [ ] Review and confirm priorities at [next meeting]`,
    previewSections: ['Features Being Prioritized', 'Must Have', 'Key Decisions']
  }
];

export function getTemplateById(id: string): Template | undefined {
  return TEMPLATES.find(t => t.id === id);
}

export function getTemplatesByCategory(category: Template['category']): Template[] {
  return TEMPLATES.filter(t => t.category === category);
}
