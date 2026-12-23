# Architecture

```text
React + Vite browser client
        | HTTPS / JSON + Bearer JWT
        v
Express REST API (/api/v1)
  | auth middleware / role guard
  | validation + rate limit + Helmet + CORS
  v
Mongoose models
  | User 1--* Job (createdBy)
  | Candidate 1--* Application *--1 Job
  v
MongoDB
```

## Core entities
- User: name, email, password hash, role, profile fields, disabled flag.
- Job: title, company, description, location, work mode, type, skills, salary, deadline, owner.
- Application: candidate, job, cover letter, status. A compound unique index prevents duplicate applications to the same job by the same candidate.

## Trust boundaries
The browser is untrusted. Role checks are enforced by API middleware, not merely by hiding frontend controls. Public registration cannot select privileged roles. JWTs are signed server-side and passwords are bcrypt-hashed.
