# Kindstart voice and copy guide

Kindstart talks like a calm, kind friend who knows a little about fitness. It is made for women in midlife and beyond, but it never says so out loud.

## Voice
- **Warm, calm, adult, confident.** No hype, no shouting, no exclamation-mark pileups (one is fine for a real celebration).
- **Short sentences.** One idea each. Use everyday words.
- **Never shame.** No "you failed", "missed", "behind", "over budget". Say what's next instead ("Pick it up tomorrow").
- **Never label her.** Don't write "senior", "elderly", "older adult", "anti-aging" or "menopause fix". Midlife and menopause are talked about plainly and positively when they come up.
- **No medical claims.** "May help", "talk to your doctor". No diagnosing or treating.
- **Estimates are honest.** AI and calorie numbers are "about" or "an estimate", and she can always edit them.

## Words
| Say | Not |
|---|---|
| Protein, carbs and fat | macros (unless the ⓘ explains it) |
| Daily goal / target, "about 1,800 calories" | deficit, TDEE, BMR, maintenance |
| Times you do a move (reps), sets | volume, sets × reps shorthand without a tip |
| Rest | recovery period |
| Estimate | calculation |
| Easier version | regression |

Use "calories" in sentences; "kcal" only as the small unit next to a number.

## Explain in place
Anything a newcomer might not know gets a small ⓘ that opens a short plain explanation (`InfoTip` in `js/ui.js`, texts in `TIPS`). Current tips: macros, protein, carbs, reps/sets, calories. Add new ones there; keep each to 2-3 sentences.

## Buttons and messages
- Buttons say what happens: "Save", "Add to lunch", "Start workout". Not "Submit" or "OK".
- Errors say what to do next, never just what broke. "That didn't save. Try again" beats "Error 500".
- Empty states always offer one friendly action.
- Celebrate effort and consistency, not only numbers.

## Accessibility
Body text 17px or larger, tap targets 48px or larger, no meaning by color alone.

## Tracks
Strings the plan and warm-up use for each track (E0.2). Gentle keeps today's words exactly.
- **Plan heading:** Gentle "Your 4-week plan" · Lift "Your 4-week plan: build strength" · Lock In "Your 4-week plan: show up and build the habit".
- **Warm-up line under the dots:** Gentle "nice and easy, no rushing" · Lift "dynamic warm-up, get loose" · Lock In "short and upbeat".
- **Lift warm-up:** march, arm circles, bodyweight squats. "Stand tall and march in place, driving your knees up." / "Make big circles, 10 forward, then 10 back." / "Sit your hips back and down, chest up."
- **Lock In warm-up:** same three moves, shorter and upbeat. "March in place, nice and bouncy." / "Big circles forward, then back." / "Ten easy reps. You are warm."
- **Time choices:** Lift adds 60 and 75 minutes. Lift plans have at most 6 moves and rest 90 to 120 s on compound moves.

- **Prep safety (E4.9):** "Never cut water or salt on your own. Skipping fluids can be dangerous." / "Eating very little for a long time is dangerous. Kindstart never tells you to go lower." / "Work with a coach or a doctor, especially in the last weeks before a show." Shown once when Prep is chosen and always in the Track sheet while on Prep.

## Under 18
- Goal label for ages 13 to 17: "Lose weight (talk to a parent or doctor first)"
- Home card (one time): "Growing bodies need plenty of food and sleep. Big changes to how you eat are best planned with a parent or doctor."
- Daily targets note: "For under 18s, calories can’t go below your maintenance minus 10%."

## Levels and points (E2.4)
Lock In and Lift only. Profile has "Show levels and points" to hide them. Points: workout 10, short workout 5, a day with food logged 3, protein goal hit 2, a personal best 5. Levels: Starter, Regular (30), Committed (100), Locked In (250), Unstoppable (500), Legend (1000). Level-up screen: "Level up", the name, "You keep showing up, and it shows.", button "Keep going".

## Weekly challenge (E2.5)
Lock In and Lift only. One challenge a Monday that fits her: "N workouts this week" (N = scheduled days, 2 to 4), "Protein goal on 4 days", "Log food on 5 days", and on Lift "Beat one lift from last week". Home shows a ring card; Progress shows it with "Challenges won: N". When done: "Done. Badge earned." No penalty: "Missing a week costs nothing."

## Friend codes (E2.6)
Lock In and Lift, signed in only. Profile → Friends: "Share your code with someone you know. A friend sees only your first name, streak, level and workouts this week. Never food, weight or photos." Add box "Friend's code", buttons Add, Copy, Cheer (then "Cheered"), Remove. Errors: "A friend code is 6 letters or numbers." · "That code isn’t valid. Check it and try again." · "That is your own code." · "Friends have to be in the same age group." Under 18: "Friends can only be people in the same age group. If you are under 18, only add friends who are also under 18, and talk with a parent or guardian about who you add." Cheer note: "1 friend cheered you today."

## Common questions (E5.3)
Free, offline sheet in `js/data/faq.js`, opened by "Common questions ›" in the player and on every exercise sheet. Five questions (sore vs sharp, core tight, how heavy, bad joint day, when to rest). Each ends with a bold "Stop and check with a doctor if…" line; no diagnosis, no promises. Footer: "This is general information, not medical advice."

## Weekly check-in (E5.4)
Gentle only, opt-in (new Gentle setups, or Profile → "Weekly "how capable do you feel""). Home card: "How capable do you feel this week?" with five drawn faces (Not very, A little, Getting there, Fairly, Very) and "Not this week". Progress: "How capable you feel" bars with one kind sentence. No reminders.

## Your results (E6.1)
Top of Progress, one card set per track, from what the person logged only. Gentle: Workouts done, How capable you feel, You can now ("X: 12 reps, up from 8"), Your measurements. Lock In: Streak, Level, Challenges won, Best week. Lift: Main lifts (best set and estimated 1-rep max), Volume per week, Personal bests, Then and now. Prep: 7-day average weight, Macros hit, Phase progress, Cardio and steps. A card hides until there is data; with none ready: "Keep going. This fills in after a few workouts." Never a scolding line.

## Monthly recap (E6.2)
First open of a new month (only if last month had a workout): Home card "Your November in a few cards" with "Take a look" / "Not now". Swipeable cards: Your month (biggest win), Workouts, Weeks in a row, Getting stronger or How capable you felt, Into next month. Re-open from Progress ("November recap"). "Share a picture" shows only counts and a win line: no weight, food or photos, ever (and never photos for under-18s).

## Big moments (E6.3)
One full-screen moment per visit to Home, for: a personal best ("New personal best" / Gentle: "A little stronger"), a streak of 7, 30, 100 or 365 days, a finished plan ("Plan complete" / Gentle: "Your plan is complete"), a won challenge ("Challenge won" / Gentle: "Challenge done"), and a level-up. Button: "Keep going". Gentle: calm, no confetti. No confetti with Reduce motion; the sound follows the sound setting. Each moment also adds a line to "Big moments" on Progress.

## 4 weeks ago vs now (E6.4)
Once a month on Home, only when it is good or neutral news (never a scolding comparison; nothing shows when the number went down). Card "4 weeks ago vs now" then one line per track: Gentle "Workouts a week: 1 then, 2 now." (plus how capable you feel); Lock In "Active days: 6 then, 9 now."; Lift "Bench press: best set 60 kg then, 65 kg now."; Prep "7-day average weight: 80 kg then, 79.4 kg now." (plain numbers, no verdict). Button "Got it" hides it until next month.

## Voice per track (E7.2)
All of these lines live in `js/voice.js` and screens read them by track (`say(key, track, n)`). Gentle: calm, kind, "it all counts" (today's words, unchanged). Lock In: short and upbeat, "show up today". Lift: direct and numbers-first. Prep: precise, no fluff. Keys, each written four ways: greeting (morning, afternoon, evening), paywall title (E8.4; Gentle "What Premium adds", prices and the feature list are the same for every track), plan heading, workout done, rest day, welcome back, streak. Same rules as above: no labels, no medical promises, no shaming (never "missed", "failed", "behind", "lazy").
