# Backend API

Every route. All need `Authorization: Bearer <Cognito ID token>`; the app
also sends `X-Timezone: <IANA zone>`, which is saved on the user when it
changes. Errors answer `{ "error": "<message for the user>" }`. Code:
`backend/src/router.mjs`, handlers in `backend/src/routes/`.

A **habit** in answers:

```json
{
  "id": "uuid", "title": "Drink water", "description": "", "icon": "water",
  "cycle": "daily", "status": "active",
  "createdAt": "2027-01-14T05:00:00.000Z", "updatedAt": "2027-01-14T05:00:00.000Z",
  "period": { "start": "2027-01-14", "done": true, "note": "Felt great", "streak": 4 }
}
```

`period` is the current period in the user's time zone
([how](../flows/completing-a-habit.md#periods-and-time-zones)).

| Route | Request | Answer |
| --- | --- | --- |
| `GET /me` | | `{ user: { email, name, timezone } }` |
| `GET /habits` | | `{ habits: [habit] }`, every habit incl. archived, oldest first |
| `POST /habits` | `{ title, icon, cycle, description? }` | 201 `{ habit }` |
| `GET /habits/:id` | | `{ habit }` |
| `PUT /habits/:id` | any of `{ title, description, icon, cycle, status }` | `{ habit }` |
| `DELETE /habits/:id` | | 204; check-ins go with it |
| `PUT /habits/:id/done` | `{ note? }` | `{ habit }`; again in the same period only replaces the note (if given) |
| `DELETE /habits/:id/done` | | `{ habit }`; removes this period's check-in |
| `GET /stats` | | `{ timezone, habits: [{ id, title, icon, cycle, status, currentStreak, bestStreak, total, rate, history: [{ start, done }] }] }`, archived left out |

- Allowed values (cycles, statuses, icons, lengths):
  `backend/src/habits/habitOptions.mjs`. Bad input = 400 with a message.
- Someone else's habit, or an id that isn't a UUID = 404.
- `PUT /habits/:id/done` on a paused or archived habit = 409.
- No token or a bad one = 401; Cognito IDs not set = 503.
