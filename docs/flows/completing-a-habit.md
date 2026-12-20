# Completing a habit

From a tap on a card to a saved check-in, and how "today", "this week" and
"this month" are worked out so habits reset at the user's local midnight.
[Diagram](completing-a-habit.html). Why it's designed to feel rewarding:
[business/product.md](../business/product.md).

## Steps

1. **Tap the card.** It flips over (`src/habits/HabitCard.jsx`) to two
   choices: green **Done** and neutral **Add note**. Tapping anywhere else
   flips it back. Paused and archived cards open the edit popup instead.
2. **Done** or **Add note → Mark complete** (`NoteModal.jsx`). Inside the
   tap, before anything is sent, `useCelebration.js` plays the reward
   (`src/rewards/celebrate.js`): a buzz, a chime, a burst of dots around
   the card, and a toast with **Undo**. A streak milestone (3, 7, 14, 30…)
   gets a bigger chime and a "🔥 7 days in a row!" toast; finishing the
   last active habit gets confetti and "All done! 🎉".
3. **Saved.** `useHabits.js` turns the card green at once and calls
   `PUT /habits/:id/done` (with `{ note }` if there is one). If the backend
   refuses, the card goes back and the error shows.
4. **Backend.** `routes/habits.mjs` checks the token and finds the user
   (`accounts/signedInUser.mjs`), saving the phone's time zone from the
   `X-Timezone` header if it changed. `habits/completions.mjs` works out the
   current period and inserts a `habit_events` row. A second tap in the same
   period adds nothing (unique `habit_id, period_start`); a new note
   replaces the old one.
5. **Undo** (toast, or tap a done card → **Undo**) calls
   `DELETE /habits/:id/done`, which deletes this period's check-in.

## Periods and time zones

- The app sends the phone's IANA time zone (`America/Denver`) on every
  call. The backend saves it on the user, so it's always the zone the user
  is in now, travel included.
- `backend/src/habits/periods.mjs` turns "now" into the user's local date,
  then into the period start for the habit's cycle: that day, that week's
  Monday, or the 1st of the month. The period start is a plain date string
  (`2027-01-14`) stored on the check-in; the exact moment is kept in
  `completed_at` (UTC).
- So a daily habit is "done" until the user's own midnight, a weekly one
  until Monday 00:00, a monthly one until the 1st.
- The app reloads habits whenever it comes back to the foreground, so the
  home screen app opened the next morning shows a fresh day.
- After flying west, "today" can briefly be the day you already checked
  off; after flying east, a new day can start early. Both follow the clock
  where you are.

## Streaks

`backend/src/stats/streaks.mjs`, from the check-ins' period starts:

- **Current streak:** periods in a row up to now. An unticked current
  period doesn't break it until it's over, so the morning shows
  yesterday's streak, not zero.
- **Best streak:** longest run ever.
- **Rate:** done periods over the last 30 days, 12 weeks or 12 months
  (from the habit's first period).
- Changing a habit's cycle re-reads old check-ins in the new cycle: a check-in
  counts for whichever new period contains its date. Pausing doesn't
  protect a streak.
