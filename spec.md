# Feature Specification: Match My Trial Web App

**Feature Branch**: `[001-match-my-trial-web-app]`  
**Created**: 2025-10-24  
**Status**: Draft  
**Input**: User description: "Create a JavaScript web app using CSS and or HTML to Aid users in India to find eligible clinical trials by condition, age group, and gender; maintain provided visual design; fetch data from ClinicalTrials.gov; deploy on Vercel and host repository on GitHub."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find Eligible Recruiting Trials (Priority: P1)

As a health seeker in India, I want to enter my condition, age group, and gender so that I can see a list of currently recruiting trials that match me in India only not all over the world.

**Why this priority**: This is the core promise of the product; without it the app delivers no value.

**Independent Test**: Simulate a search request with known matching trials and confirm at least one recruiting result renders with green status in India.

**Acceptance Scenarios**:

1. **Given** the homepage loads successfully, **When** the user enters a valid condition, selects gender and age group, and submits search, **Then** the system fetches data from ClinicalTrials.gov filtered to India and displays matching trials.
2. **Given** the API returns trials with `Recruiting` status, **When** results render, **Then** each recruiting trial card shows a green indicator, trial title, status label, location, and "Open" link.

---

### User Story 2 - Communicate Not Yet Recruiting Opportunities (Priority: P2)

As a prospective participant, I want to know which trials are not yet recruiting so I can monitor future opportunities.

**Why this priority**: Users benefit from awareness of near-future trials; enhances engagement and follow-up planning.

**Independent Test**: Inject mock API data containing `Not yet recruiting` status and verify rendering with blue indicator and appropriate labeling in India.

**Acceptance Scenarios**:

1. **Given** the search results include `Not yet recruiting` trials, **When** the results list renders, **Then** each such trial card displays a blue indicator, status label, and is visually distinct from recruiting trials.
2. **Given** a trial is `Not recruiting`, **When** the card renders, **Then** it shows a red indicator and explanatory status text with a "Open" link to the page.

---

### User Story 3 - Learn About the App and Creator (Priority: P3)

As a visitor, I want an about section that explains the app, links to the GitHub repo, and allows me to connect with the creator.

**Why this priority**: Establishes credibility, aligns with provided design assets, and supports collaboration.

**Independent Test**: Load the homepage and verify the about section matches provided content, layout, and links in India.

**Acceptance Scenarios**:

1. **Given** a user clicks the About menu icon, **When** the about panel expands, **Then** it displays the supplied biography, GitHub link placeholder, and LinkedIn follow prompt matching the design copy.
2. **Given** the app deploys to Vercel, **When** the about section loads, **Then** all text and links render identically to the provided mockups.

---

### Edge Cases

- What happens when the ClinicalTrials.gov API returns zero matches for the provided filters? The UI must display the message "There were no results available" and surface fallback informational cards describing how to find more trials.
- How does the system handle API timeouts, rate limits, or upstream errors? The app must avoid hitting the API on every search by maintaining a refreshed cache that updates at most every two weeks, and it must show an inline error while serving the latest cached results when possible.
- How should the UI respond when a user submits without selecting gender or age group? The search action must be blocked and a warning banner or inline hint should instruct users to complete the missing fields.
- What if ClinicalTrials.gov returns trials without complete fields (e.g., missing status or location)? The app must gracefully handle incomplete data by substituting "Not specified" placeholders without breaking the card layout.
- How will the app behave on small screens or low-bandwidth connections when images and cards load? The interface must remain responsive with mobile-friendly layout and defer heavy assets to ensure usability on constrained networks.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to input a disease/condition string, select gender (male/female), and age group (0–17, 18+) on the homepage.
- **FR-002**: System MUST validate that all three parameters are provided before enabling the search action, surfacing inline guidance for missing selections.
- **FR-003**: System MUST query the ClinicalTrials.gov OpenAPI (REST JSON endpoint), filtering to trials located in India and matching the provided condition, gender eligibility, and age range.
- **FR-004**: System MUST transform API results into cards preserving provided design cues (logo, colors, indicators) and display recruiting status with green/blue/red dots.
- **FR-005**: System MUST distinguish trial statuses (`Recruiting`, `Not yet recruiting`, `Not recruiting`) and order results to highlight actively recruiting studies first.
- **FR-006**: System MUST provide direct links (“Open”) to the ClinicalTrials.gov trial pages within each card.
- **FR-007**: System MUST surface friendly messaging when no trials match or when upstream errors occur, while keeping the search form accessible.
- **FR-008**: System MUST include the about section content exactly as provided, accessible from the homepage via the menu toggle.
- **FR-009**: System MUST support eventual deployment to Vercel, including configuration (build command, output directory, environment variables if an API proxy is used) even if deployment steps are executed later.
- **FR-010**: System MUST maintain repository readiness for GitHub (build scripts, README pointers) and include the supplied logo asset in the deployed UI.
- **FR-011**: System MUST maintain a cached dataset of relevant trials refreshed no more than once every two weeks to reduce API load and ensure availability during outages.

### Key Entities *(include if feature involves data)*

- **Trial**: Represents a clinical study fetched from ClinicalTrials.gov; attributes include title, status, recruitment locations, gender eligibility, age range, conditions, official URL.
- **SearchQuery**: Captures user-entered condition string, selected gender, and age group, and derives filters for API requests.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 90% of trial searches return a response (success or friendly empty state) within 3 seconds under normal network conditions.
- **SC-002**: At least 95% of displayed trial cards correctly reflect the recruitment status from ClinicalTrials.gov in user testing.
- **SC-003**: 80% of beta testers report that the about section clearly communicates the app purpose and creator after first visit (survey).
- **SC-004**: Deployment pipeline enables publishing updates to Vercel in under 5 minutes from main branch merge, with automated GitHub integration.
