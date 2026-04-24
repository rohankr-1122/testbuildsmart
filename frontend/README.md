# BuildSmart Project Manager Frontend

React + Bootstrap frontend for the Project Manager backend (`/api` context path on port `8086`).

## Implemented Modules

- Dashboard with KPI cards and recent projects
- Projects list with search and create form
- Project details with milestone/task status updates and task creation
- Approvals management (create, approve, reject with mandatory reason)
- Notification center with read/mark-all-read actions and priority accent bars
- Template management (read-only based on available backend endpoints)
- Profile page (local session profile update)
- Auth page (JWT paste or mock token for UI development)
- Error pages: 403, 404, 500

## Backend Endpoint Mapping

- `GET /api/projects`, `POST /api/projects`
- `GET /api/projects/{projectId}`
- `GET /api/projects/{projectId}/milestones`
- `PATCH /api/projects/milestones/{milestoneId}/status?status=...`
- `GET /api/projects/{projectId}/tasks`
- `POST /api/projects/{projectId}/tasks`
- `PATCH /api/projects/tasks/{taskId}/status?status=...`
- `GET /api/approvals`, `GET /api/approvals/pending`, `GET /api/approvals/stats`
- `GET /api/approvals/project/{projectId}`
- `POST /api/approvals`
- `POST /api/approvals/{approvalId}/approve`
- `POST /api/approvals/{approvalId}/reject?rejectionReason=...`
- `GET /api/notifications`
- `GET /api/notifications/user/{userId}`
- `GET /api/notifications/unread-count/{userId}`
- `PATCH /api/notifications/{notificationId}/read`
- `PATCH /api/notifications/mark-all-read/{userId}`
- `GET /api/templates`, `GET /api/templates/{templateId}`

## Design Notes

Theme follows BuildSmart Finance style:

- Primary orange `#F06222`
- Deep navy sidebar `#1A2130`
- Workspace background `#F8F9FB`
- Inter typography
- Rounded white cards with very soft shadows
- Borderless table style and pill badges
- Left accent bar on notifications by priority

## Run

```powershell
Set-Location "C:\Users\2479642\Desktop\backend\frontend"
npm install
npm run dev
```

By default, Vite proxy forwards `/api` to `http://localhost:8086`.

## Build

```powershell
Set-Location "C:\Users\2479642\Desktop\backend\frontend"
npm run build
```

## Notes

- Security in backend allows `ADMIN` and `PROJECT_MANAGER`; routes are role-guarded accordingly.
- Login page uses token-paste flow because no auth controller is exposed in this module.
- Template/Profile CRUD buttons are intentionally disabled where backend endpoints are not currently exposed.

