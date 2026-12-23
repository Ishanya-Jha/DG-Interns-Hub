# Test plan

| # | Scenario | Expected result |
|---|---|---|
| 1 | Health endpoint | 200 and status ok |
| 2 | Register with valid data | 201 and candidate created |
| 3 | Register duplicate email | 409 |
| 4 | Register short password | 400 |
| 5 | Login with valid credentials | 200 and JWT returned |
| 6 | Login with wrong password | 401 |
| 7 | Read profile without token | 401 |
| 8 | Read profile with token | 200 |
| 9 | List jobs | 200 with data and meta |
| 10 | Search jobs | Matching jobs only |
| 11 | Filter by work mode | Matching jobs only |
| 12 | Read unknown job | 404 |
| 13 | Candidate creates application | 201 |
| 14 | Candidate applies twice | 409 duplicate |
| 15 | Candidate reads own applications | 200 |
| 16 | Candidate creates job | 403 |
| 17 | Recruiter creates job | 201 |
| 18 | Unrelated recruiter edits job | 403 |
| 19 | Recruiter changes own applicant status | 200 |
| 20 | Candidate accesses admin overview | 403 |
| 21 | Admin reads overview | 200 with counts |
| 22 | Profile update | Updated profile returned |
| 23 | Invalid application status | 400 |
| 24 | Malformed/expired JWT | 401 |
| 25 | API rate limit exceeded | 429 |

Run these against a disposable test database and dedicated test accounts. Record actual results and environment; do not claim tests passed until executed.
