# Implementation Plan - Multi-Tab Job Details and Candidate Management

We will restructure the Job Detail page at `/jobs/[id]` to introduce a tabbed interface. This layout matches the wireframes provided and includes tabs for **Job Details**, **Candidate Applied**, **Shortlisted**, and **Result**. 

We will also update/create backend routes to support updates to jobs (for saving details/status) and candidates (for moving candidates to shortlisted/hired/rejected state).

---

## User Review Required

> [!IMPORTANT]
> **API Changes**: We will add a `PUT` handler to `src/app/api/jobs/route.js` and implement a new API at `src/app/api/candidates/route.js` to allow state updates.
> **Database Fields**: In `CandidateSchema`, we will add `email` and `resumeLink` fields to persist this data in MongoDB, falling back dynamically on seed/existing items.

---

## Open Questions

> [!NOTE]
> **Google Form Revocation**: Clicking "revoke" on the form link block in the mockup is assumed to deactivate the job's application form link or update the job status. We will implement it to clear the form URL or reset the job status back to `Draft`/`Failed`.
> **Bulk Select Action**: "Select: [ 10 ] [ ok ]" will be implemented to let the user select the top N candidates based on their match score (ATS score) for bulk operations (like moving to shortlisted).

---

## Proposed Changes

### Database Layer

#### [MODIFY] [candidate.model.js](file:///c:/Users/Rakesh%20Maurya/Desktop/HR_Automation_System/hr-dashboard/src/lib/models/candidate.model.js)
- Add `email` (String) and `resumeLink` (String) fields to the `CandidateSchema` so candidates have their email and resume links stored and editable.

---

### Backend API

#### [MODIFY] [route.js](file:///c:/Users/Rakesh%20Maurya/Desktop/HR_Automation_System/hr-dashboard/src/app/api/jobs/route.js)
- Add `PUT` request handler to update job fields (title, department, location, workMode, description, contact details, status, etc.) based on the job ID.
- Update GET serializer to format `email` and `resumeLink` for candidates, with automatic realistic fallbacks if they are empty in the database.

#### [NEW] [route.js](file:///c:/Users/Rakesh%20Maurya/Desktop/HR_Automation_System/hr-dashboard/src/app/api/candidates/route.js)
- Implement `PUT` request handler to update candidate statuses (individual updates e.g. "not interviewed yet", "interviewed", "selected", "not selected" or bulk update to "Shortlisted").

---

### Frontend Components & Pages

#### [MODIFY] [page.js](file:///c:/Users/Rakesh%20Maurya/Desktop/HR_Automation_System/hr-dashboard/src/app/%28dashboard%29/jobs/%5Bid%5D/page.js)
- Refactor the page to use a stateful tabbed view: `activeTab` (`"details" | "applied" | "shortlisted" | "result"`).
- Implement top horizontal pills layout matching the wireframes.
- **Job Details Tab**:
  - Top header displaying Job Title, Department, and a dropdown/select to toggle status (`Draft`, `Active`, `Closed`).
  - Google Form info card containing URL, "revoke", "Copy link", and "Open form" buttons.
  - Analytics card row: `total candidate`, `shortlisted`, and `selected`.
  - Rich form with edit inputs for all job details (Work mode, employment type, salary, experience, etc.) and a "Save Changes" save state.
- **Candidate Applied Tab**:
  - Bulk select inputs: `Select [Number] [OK]` and "move to shortlist -->" action button.
  - Candidate table listing all candidates with status `"Applied"` (or default status).
  - Row displaying: ID, Name, Email, clickable Resume Link, ATS Match score, and View Details link.
- **Shortlisted Tab**:
  - Bulk action: `Select [Number] [OK]` and "Notify All" button.
  - Candidate table listing shortlisted candidates (status `"Screening"` or `"Interview"`).
  - Column with dropdown to toggle between stages: `"not interviewed yet"`, `"interviewed"`, `"selected"`, `"not selected"`. Clicking these changes their status instantly in the database.
- **Result Tab**:
  - List of final decision candidates (Hired/Rejected, corresponding to status `"Hired"` / `"Rejected"`).
  - Provides a status summary and quick actions.

---

## Verification Plan

### Automated/Manual Verification
- We will verify that each tab works seamlessly.
- We will test:
  1. Switching between tabs renders correctly.
  2. Modifying job fields and saving successfully updates the job in MongoDB.
  3. Modifying job status from the top dropdown updates the status.
  4. Selecting candidates and clicking "move to shortlist" correctly updates their status to `"Screening"` and moves them from the "Candidate Applied" tab to the "Shortlisted" tab.
  5. Changing the dropdown status in the "Shortlisted" tab (e.g. from "not interviewed yet" to "selected") updates the database and moves them to the appropriate state.
  6. The "Result" tab renders selected/rejected candidates properly.
