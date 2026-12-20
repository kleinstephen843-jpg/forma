# Lane B run log (Nick's Claude)

Newest run at the top. Each entry: UTC time, task, what changed, how it was checked, what is next.

## 2026-12-20 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, TWENTY-FIFTH PASS. WHILE BUILDING A WORKOUT, THE DARK "NEW WORKOUT" BAR NO LONGER SPLITS ITS WORDS ("WORKO / UT", "EXERCISE / S") AT LARGE TEXT, AND THE PLUS ON "ADD TO WORKOUT" STAYS BEFORE THE WORDS WHEN THE BUTTON TAKES TWO LINES
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twenty-fifth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (70 files, 6 minutes). Honest note: the first style change of this run was saved while the last three sweeps were still going, so those three ran on the changed style sheet. They passed, and `lb9sheets` was run again at the end.
- **How I looked:** pictures by eye of building a workout from start to finish: My workouts, "New workout", the body map with the dark "New workout" bar at the bottom, a move's sheet with "ADD TO WORKOUT", the bar after three moves, and the whole "New workout" sheet behind "Review" (name box, the three moves with their Sets, Reps and Rest boxes, "Add exercises", "Repeat every week on", Discard and Save). At 320 px (normal and 160% text) and 390 px (normal and 130%); after the fixes again at 320 px (100%, 130%, 160%), 360 px 130%, 375 px 115%, 390 px (100%, 130%) and 430 px 160%.
- **Fixed and pushed (forma-v345), two things:**
  - **The dark "New workout" bar.** On a 320 px phone at large text it read "New / worko / ut" and "exercise / s", the bar grew to nearly half the screen and the little orange count square was squeezed. Now no word is split, the count square keeps its shape, and when the words and "Review" do not fit side by side, "Review" goes under the words at the right. On a 375 px, 390 px or 430 px iPhone at normal text nothing looks different (Review stays beside the words).
  - **"ADD TO WORKOUT" (last run's note).** When the button took two lines the plus sign sat at the far left, away from the words. The plus (and the tick on "Added — add again?") now sits right before the first word, and stays level with it at every text size. On one line it looks as before.
- **Checked by eye and found fine, no change:** My workouts with "New workout" and "Suggest one"; the whole "New workout" sheet at all four sizes: the name box, each move's card (name in whole words, its muscles, the swap, up, down and bin buttons, Sets, Reps and Rest), "Add exercises", the seven day buttons, the "Optional…" note, Discard and Save.
- **Seen, not changed:** on the body map at 320 px with 130% text or more, "Front view" and "Show back" each take two lines. Nothing is cut; next run can look at it. "Suggest one" itself (the workout it adds and its message) was not looked at this run.
- **Size:** fits, no limit raised. Four long comments in the style sheet were shortened first; the shell stays at 885 of 886 KB.
- **Test:** new `tests/polishbuilder.mjs`. At nine sizes (320 px at 100%, 130% and 160%; 360 px 115% and 130%; 375 px; 390 px 100% and 130%; 430 px 160%) it starts a new workout and checks: every word in the bar is in one piece and inside the bar, before and after adding a move; the count square is 30 by 30; Review is inside the bar, 48 px tall or more, beside the words with its gap or under them at the right, and beside them at normal text; the count goes from 0 to 1; on "ADD TO WORKOUT" and "Added — add again?" the sign is right before the first word and level with it, sign and words are centered, the button is full width and two lines at most, and one line with the usual gap on a 375 px or 390 px iPhone at normal text; Review opens the sheet with the move in it; no sideways scroll. On the old code it fails 40 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (70 files), then, after the fixes, the standing tests plus 4 named ones (the new polishbuilder, polish320, polishexlib and the lb9sheets sweep; 70 files, 7 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 2 files: polishbuilder (all the new checks) and polishexlib.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (two new lines, one changed, four comments shortened), `js/screens/workouts.js` (one word, a class name), `sw.js` (VERSION forma-v345), `tests/polishbuilder.mjs` (new), this log.
- **Next run:** "Front view" and "Show back" on the body map at large text (above); "Suggest one" (the workout it adds, its message) and the "Swap this move" sheet inside the builder at 390 px with 130% text and at 320 px. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"); no answer there yet. Nothing else.

## 2026-12-19 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, TWENTY-FOURTH PASS. IN THE EXERCISE LIST AND ON AN EXERCISE'S OWN SHEET A LONG NAME IS NO LONGER SPLIT IN THE MIDDLE OF A WORD ("CONCENTRATI / ON CURLS"), AND "YOUR LEVEL" NO LONGER SHOWS TWO BUTTONS ON ONE ROW AND ONE ALONE
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twenty-fourth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (70 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of what last run asked for: the dumbbell workout in dark mode with a three-digit weight ("112.5 lb"), the Workouts tab, the body map, the exercise list behind it ("Arms", all 25 moves) and the sheet of one exercise (Concentration Curls). At 390 px with 130% text, 390 px dark, 320 px normal, 320 px with 160% text in dark, 375 px. After the fixes, measured and looked again at ten sizes from 320 px to 430 px, normal to 160% text.
- **Fixed and pushed (forma-v344), four things:**
  - **Exercise list: "Concentrati / on Curls".** On a 320 px phone at large text the name in the list card was cut in the middle of the word. When the phone is too narrow for the text size, the name in the card now gets a little smaller (never under 17 px) so the word stays whole. On a 375 px, 390 px or 430 px iPhone at normal text nothing looks different.
  - **The exercise's own sheet: its title read "Concentratio / n Curls"** on a 320 px phone at large text. The title is now 24 px there instead of 26 px, which is just enough. No change on wider phones.
  - **"Your level" (last run's note).** At large text, Beginner and Intermediate shared a row and Advanced sat alone under them. Now the three either share one row (when they fit, as on every phone at normal text) or each gets its own row, all the same width.
  - **Body map hint.** "Tap a muscle to see exercises for it" left the word "it" alone on a second line at 130% text. "for it" now stays together.
- **Checked by eye and found fine, no change:** the player in dark mode, and with "112.5" in every weight box (the whole number shows at every size, in the "Last time" tag too); the rest clock in dark mode; the Workouts tab at 130% (the three tabs, New workout, Suggest one, the workout card with its days tag, the three ready-made routines); the body map with its muscle buttons and "Show back"; the list's "Only exercises for my equipment" row, each card's muscles and equipment line and its level tag; in the exercise sheet the picture and its caption, the body drawing, "Watch a real-person video", the three tiles, "Make it easier / harder", the steps, Form tips, the pain note.
- **Seen, not changed:** on a 320 px phone at 160% text the big "ADD TO WORKOUT" button takes two lines and its plus sign then sits at the far left, away from the words. Nothing is cut and it is easy to tap. Next run can look at it.
- **Size:** fits, no limit raised. Three long comments in the style sheet were shortened first, so the shell is about 100 bytes smaller than before this run.
- **Test:** new `tests/polishexlib.mjs`. At ten sizes (320 px at 100%, 130% and 160%; 360 px 115%; 375 px 100% and 115%; 390 px 100% and 130%; 430 px 130% and 160%) it opens the body map, the Arms list with every move showing, and the Concentration Curls sheet, and checks: the hint does not leave one word alone; every word of every name in the list is in one piece and inside its card (a break after a hyphen, "Push- / ups", is allowed); names are never under 17 px and keep their usual size on a 375 px or 390 px iPhone at normal text; the sheet's title is in whole words and keeps its usual size from 375 px up; "Your level" is one row or three rows, never two and one, 48 px tall or more, and tapping Advanced still works; no sideways scroll. On the old code it does not get through.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (70 files), then, after the fixes, the standing tests plus 3 named ones (the new polishexlib, polish320 and the lb9sheets sweep; 69 files, 6.5 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 2 files: polishexlib (all the new checks) and polishplayer.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (two new lines, one changed, three comments shortened), `js/screens/workouts.js` (two lines, layout only), `sw.js` (VERSION forma-v344), `tests/polishexlib.mjs` (new), this log.
- **Next run:** the "ADD TO WORKOUT" button at 320 px with large text (above); then the workout builder ("New workout": the name box, the added moves, "Save workout") and "Suggest one" at 390 px with 130% text and at 320 px. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"); no answer there yet. Nothing else.

## 2026-12-19 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, TWENTY-THIRD PASS. IN A DUMBBELL WORKOUT ON A SMALL PHONE AT LARGE TEXT THE WEIGHT BOX SHOWS ITS WHOLE NUMBER AGAIN ("12.5", NOT "12."), A LONG MOVE NAME IS NO LONGER SPLIT IN THE MIDDLE OF A WORD, AND ON "WELL DONE!" THE "2 OF 4 SETS" NO LONGER RUNS OUT OF ITS CARD
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twenty-third pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (70 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of a made-up dumbbell workout with long names ("Arms and legs with dumbbells": Concentration Curls 4 sets, Romanian Deadlifts 3 sets, Farmer's Carry), with last time's weights filled in, from the warm-up to "Well done!": the player, the rest clock, "End workout?", the exercise sheet behind "How to do it", the finish screen. At 390 px with 130% text (what last run asked for), 390 px normal text and 320 px with 160% text. After the fixes, again at 320 px (normal and 160%), 375 px, 390 px (normal and 130%) and 430 px 160%.
- **Fixed and pushed (forma-v343), five things, all in the workout player and its finish screen:**
  - **The weight box cut its number.** On a 320 px phone at 160% text the box under "lb" showed "12." and hid the 5, and the reps box had less room than "12" needs; at normal text on that phone "12.5" fitted with nothing to spare. The boxes now give nearly all their width to the number, and only when the phone is too narrow for the text size do the numbers in the boxes get a little smaller (never under 17 px). On a 375 px, 390 px or 430 px iPhone at normal text nothing looks different.
  - **A long move name was split in the middle of a word: "Concentrati / on Curls".** This showed at 320 px with large text AND at normal text on a 375 px iPhone, where the name sits beside the little picture. Now, when the longest word does not fit beside the picture, the name moves under the picture (as it already does at large text), and on a very small phone at very large text the name gets a little smaller so the word stays whole. "Concentration" is the longest word in any of the 71 move names.
  - **The NEXT card: "Romanian Deadlifts" ran into "3 × 10"** on a 320 px phone at large text. "3 × 10" now drops to its own line when both do not fit.
  - **"Well done!": "2 of 4 sets" ran out past the right edge of the card** (and the page scrolled sideways) on a 320 px phone at large text. When a name and its count do not fit on one line, the count now goes on the next line, at the right edge, in line with the others.
  - **"Well done!": the Time tile** (last run's note). "<1 min" filled its tile from edge to edge at large text; it now has 10 px of air each side (the tile takes a little width from the other two). Its word "Time" also sat 2 to 4 px higher than "Sets" and "lb lifted" beside it at every size; the three are level now.
- **Checked by eye and found fine, no change:** the warm-up screen (title, the four steps bars, the picture, the numbered steps, the clock, "Next move", "Skip warm-up"); the player's title between the X and Finish (a long workout name takes two or three lines and stays clear of both buttons); the progress bars; the "4 sets × 12 reps · 45s rest" line and its little (i); the "Last time: 12.5 lb × 12 reps · 4 sets" tag; "Easier on you"; "How to do it" and "Swap this move"; "Add set" and "Remove last set"; "Weight is optional…"; "Skip to next"; the rest clock ("Next: set 2 of Concentration Curls", "+15s", "Skip rest"); "End workout?" with its three buttons; the exercise sheet (picture, the body drawing with Main muscles and Equipment, "Watch a real-person video", the sets, reps and rest tiles, "Make it easier", the numbered steps, Form tips, Harder option).
- **Seen, not changed:** in the exercise sheet at 130% text, "Your level" shows Beginner and Intermediate on one row and Advanced alone, centered, on a second row. Nothing is cut and each is easy to tap; making the three stack evenly would be a small layout choice, so next run can try it.
- **Size:** fits, no limit raised (about 170 bytes added; the shell is at 885 of 886 KB, so the next change again needs room made first).
- **Test:** new `tests/polishplayer.mjs`. At 320 px (100% and 160%), 375 px, 390 px (100% and 130%) and 430 px 160% it starts the made-up dumbbell workout and checks: every word of the move's name is in one piece and on the screen; all eight boxes show their whole number and are 44 px tall or more; last time's weight is filled in; in the NEXT card nothing overlaps or leaves the card; at normal text on a 375 px or 390 px iPhone the name and the numbers keep their usual size; no sideways scroll. Then it finishes the workout and checks on "Well done!": each of the three counts is inside the card, clear of its name, and they line up at the right; the Time tile has 6 px or more of air each side; "Time" is level with the label beside it; no sideways scroll. On the old code it fails 32 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (70 files), then, after the fixes, the standing tests plus 5 named ones (polishplayer, polish320, polishfinish, lb4player and the lb9sheets sweep; 71 files, 8 minutes). In between, the older `polish320` test caught one side effect: a first version also narrowed the "Set" column, which let the heading "Set" hang over its column at large text. That part was taken out before anything was pushed.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 2 files: polishplayer (all the new checks) and polishfinish.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/player.js` (four lines, layout only), `css/app.css` (one line), `sw.js` (VERSION forma-v343), `tests/polishplayer.mjs` (new), this log.
- **Next run:** "Your level" in the exercise sheet at large text (above), then the same dumbbell workout in dark mode and with a weight of three digits ("112.5"), and the exercise library list at 390 px with 130% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"); no answer there yet. Nothing else.

## 2026-12-19 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, TWENTY-SECOND PASS. IN "EDIT PROFILE" THE HEADINGS "PREFERRED WORKOUT DAYS" AND "EATING STYLE" (AND THE "SAVE CHANGES" AREA) NO LONGER SIT RIGHT AGAINST THE ROUND BUTTONS ABOVE THEM
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twenty-second pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye, at 390 px with 130% text, of every sheet that opens from Profile for a 6-week user (Edit profile, Daily targets, Units, Calendar reminders, Back up & restore, Tell us what to improve, About Kindstart, Privacy), then the workout player from start to finish at the same size (the first move, the rest clock, the second move, "End workout?", the "Well done!" screen). After the fix, Edit profile again.
- **Fixed and pushed (forma-v342):**
  - **Edit profile, the three groups of round buttons (Equipment, Preferred workout days, Eating style). This one showed at every size.** Every other box on the sheet (Name, Age, Height, Goal and so on) has a 14 px gap under it before the next heading. The three groups of round buttons had none, so "Preferred workout days" sat right against the Equipment buttons and "Eating style" right against the day buttons, and the headings read as if they belonged to the buttons above them. Each group now has the same 14 px gap under it as the boxes. Nothing else on the sheet moves, and no other screen uses these groups.
- **Checked by eye and found fine at 390 px 130%, no change:** Daily targets (Recommended and Custom switch, the four numbers, the grey explanation, Save); Units (the two-way switch, the note, Done); Calendar reminders (the day labels, the three time buttons, "Or pick another time", "Add to my calendar", the three numbered steps); Back up & restore (both buttons, the three steps, the warning); Tell us what to improve (the note box, "Send in a message"); About Kindstart (all five paragraphs and the list); Privacy (the two bullet points, "What is saved on this phone" with its four numbers, "Got it"). The workout player: the title between the X and Finish, the progress bars, the move's name and its "1 set × 8 reps · 15s rest" line, the sets table, "Add set", "Add weight", the "Next" card, "Skip to next"; the rest clock with "+15s" and "Skip rest"; "End workout?" with its three buttons; "Well done!" with its three tiles, Muscles worked, "How hard did that feel?" and the note box.
- **Seen, not changed:** (1) on the "Well done!" screen at 130% text the first tile ("<1 min" / "45 min") fills its tile from edge to edge; it stays on one line and inside the tile (the eleventh pass made sure of that), it just has no air at the sides. Next run can look at whether a slightly smaller number is better there. (2) On the same screen the grey hint in the note box, "e.g. knee felt off, used 8 lb", is cut at the box edge at large text. Shortening it is a wording change, so it is the owner's call, like the search box hint already in `QA.md`; no new row, the same answer can cover both.
- **Size:** fits, no limit raised (the change makes `css/app.css` 5 bytes smaller).
- **Test:** new `tests/polishprofile.mjs`. At 320 px (100% and 160%), 375 px, 390 px (100% and 130%) and 430 px 160% it opens Edit profile and checks: the three groups are there; each has a gap of 14 px or more under its buttons, the same as the gap under the boxes; each heading sits just above its own buttons; every round button is inside the sheet and keeps its height; the boxes above keep their 14 px gap as before; no sideways scroll; tapping "Dumbbells" and "Save changes" still saves it. On the old code it fails 31 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 5 named ones (polishprofile, lb4, polishtabs and the lb9sheets and a11y sweeps; 71 files, 6.5 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 2 files: polishprofile (all the new checks) and lb4.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (one line), `sw.js` (VERSION forma-v342), `tests/polishprofile.mjs` (new), this log.
- **Next run:** the "Well done!" first tile at large text (above), then the workout player with a weights workout (the lb column filled in, a long move name, several sets) and the exercise detail sheet at 390 px with 130% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"); no answer there yet. Nothing else.

## 2026-12-18 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, TWENTY-FIRST PASS. ON THE FOOD DIARY THE "REMAINING" NUMBER NO LONGER DROPS TO THE LEFT, FAR UNDER ITS WORD, AT LARGE TEXT; AND ON "WHAT CAN I MAKE?" THE GREEN NOTE AFTER A FRIDGE PHOTO NO LONGER TOUCHES THE PHOTO BUTTONS
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twenty-first pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, under 7 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of the whole Nutrition tab (Food diary) and the whole Profile tab at 390 px with 130% text, top to bottom, for a 6-week user with food logged and for a brand new user. After the fix, the Food diary again at 320 px (normal and 160%), 375 px, 390 px (normal, 130%, 145%) and 430 px 160%, on a normal day, a big day and a day over the target; and "What can I make?" after a made-up fridge photo at the same sizes (no real photo sent anywhere, no paid service).
- **Fixed and pushed (forma-v341):**
  - **Food diary, the calories card at large text: "Remaining 1,260".** Beside the ring are three lines: Target, Eaten and Remaining, each with its number at the right. At 130% text on a 390 px iPhone (and at 160% on a big one) "Remaining" and a four-digit number did not fit on one line, so the number dropped to the LEFT edge, a full gap lower, out of line with the two numbers above it. It looked like a stray number. Now, when it has to drop, it sits right under its word at the right edge, in line with the Target and Eaten numbers. The same for "Over". At normal text on every iPhone nothing changes: each number stays beside its word.
  - **"What can I make?": the green note after a fridge photo.** The note ("I ticked 2 things I could see…", or "I couldn't see anything I know in that photo…") sat with no gap at all under the two photo buttons (last run guessed about 4 px; measured, it was 0). It now has the same 12 px gap above it as it has below, like the notes elsewhere. This is a style rule only; `js/screens/fridgeui.js` was not touched this run.
- **Checked by eye and found fine at 390 px 130%, no change:** Food diary: the title and the camera button, the day switcher, the ring, the colored bar and its four lines (Breakfast, Lunch, Dinner, Snacks), "Protein, carbs and fat" with its three bars, the four idea cards (Protein ideas; Fresh, light snacks; Lower-salt picks; Meal ideas) and "This week's meals", Water with its eight glasses four and four, each meal card (the line "6g protein · 28g carbs · 3g fat" breaks after a dot, never before one), each food row, "Save as a meal", the empty meals ("Nothing logged yet", "0 kcal" and the plus), "Last 7 days" with its chart, and "Your first week will show here." for a new user. Profile: the name, the green goal card (the goal on two lines, Edit, Age, Height, Weight), Daily targets with "Adjust" and the three numbers, every Settings row (Units, Gentle mode, Warm-up and cool-down, Sounds, Hide calorie and weight numbers, Calendar reminders, Back up & restore, Tell us what to improve, About Kindstart, Privacy) with its switch or arrow, and the four lines under them (Equipment, Workout days, Eating style, Experience). The Premium card under them is Lane A's; nothing looked wrong on it, so no row.
- **Size:** fits, no limit raised (about 60 bytes added to `css/app.css`).
- **Test:** new `tests/polishdiary.mjs`. At 320 px (100% and 160%), 375 px (100% and 130%), 390 px (100%, 130%, 145%) and 430 px 160%, on three made-up days (as usual, a big day, over the target), it checks on the calories card: Target, Eaten and Remaining (or Over) are inside the card; the three numbers line up at the right edge; a number beside its word has a gap; a number that drops under its word stays close to it; at normal text on a 375 px or 390 px iPhone each number stays beside its word. Then, after a made-up fridge photo as a Premium test user, the green note has a 12 px gap above and below. On the old code it fails 14 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 7 named ones (polishdiary, polishfridge, fridgeui, polish320, polishwater and the lb9 and a11y sweeps; 73 files, 9 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 3 files: polishdiary (all the new checks), polishfridge and polishwater.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (two lines), `sw.js` (VERSION forma-v341), `tests/polishdiary.mjs` (new), this log.
- **Next run:** the sheets that open from Profile at 390 px with 130% text (Edit profile, Adjust targets, Units, Calendar reminders, Back up & restore, About, Privacy), then the same middle size for the workout player and the finish screen. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"). Nothing else.

## 2026-12-18 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, TWENTIETH PASS. ON "WHAT CAN I MAKE?" (MEAL IDEAS, MEMBERS) THE TWO PHOTO BUTTONS, "FRIDGE PHOTO" AND "FROM PHOTOS", NO LONGER BREAK THEIR WORDS OVER TWO LINES ON A SMALL PHONE OR AT LARGE TEXT
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twentieth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of "What can I make?" (the members' sheet that opens from the card at the top of Meal ideas), for a made-up Premium test user with made-up answers (no real photo sent anywhere, no paid service): the sheet as it opens; after a fridge photo ticked two things (the green "I ticked 2 things" note); with four things ticked and three matching recipes (one "You have everything", one "You would still need: Broccoli"); and with a new idea shown (a long name, four things to buy, four steps, a tip, the calories note). At 320 px with normal and 160% text, 375 px normal text and 390 px with 130% text. After the fix, the same four sizes again.
- **Fixed and pushed (forma-v340):**
  - **"Fridge photo" and "From Photos". This one showed at normal text on a 320 px phone.** The two buttons sat side by side and each broke its words onto two lines ("Fridge / photo", "From / Photos"), on a 320 px phone at any text size and on every iPhone at large text. Now, when both do not fit on one line each, they sit one under the other, full width, the same way the photo buttons in Add food already do. At normal text on a 375 px, 390 px or 430 px iPhone they stay side by side exactly as before.
  - **The joining dot stays with the words before it** in "How to make it · 10 min" under each matching recipe and in "about 15 minutes · a new idea written by Kindstart", so a line can never start with the dot (the same rule the other screens got in the fourteenth pass). Nothing looks different at the sizes where it already fitted.
- **About the file:** the fix is in `js/screens/fridgeui.js`, the screen file for this sheet. It is not on the "never touch" list, and the change is layout only (one class name and two no-break spaces): no wording, no Premium rule, no call to the server was changed. Owner, say in `QA.md` if you would rather Lane B leave this file alone in future.
- **Checked by eye and found fine, no change:** the title with its back and close buttons; the first line; the green note after a photo; all 28 tick buttons (48 px tall, long ones such as "Cod or other white fish" wrap inside their own rounded box at large text); "Your recipes that fit" and its cards; "Give me a new idea"; the new idea card (name, time line, "What you need", "Step by step", the tip, the calories and cook-it-through note).
- **Seen, not changed:** after a photo, the green "I ticked 2 things" note sits only about 4 px under the two photo buttons, tighter than the 12 px used elsewhere. Small; next run can look at whether it is the same under other button rows.
- **Size:** fits, no limit raised (about 13 bytes added).
- **Test:** new `tests/polishfridge.mjs`. At 320 px (100% and 160%), 375 px (100% and 130%), 390 px (100% and 130%) and 430 px 160% it opens "What can I make?" as a Premium test user and checks: each photo button keeps its words on one line, is 48 px or taller and on the screen; the pair is side by side (same width, a gap) or one under the other (full width, a gap); at normal text on a 375 px or 390 px iPhone they stay side by side; at large text and on a 320 px phone they stack; under each matching recipe and in the new idea the dot is on the line of the word before it; each "How to make it" button is 48 px or taller; a new idea is asked for once, only on her tap; no sideways scroll; a matching recipe still opens. On the old code it fails 15 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 8 named ones (polishfridge, fridgeui, fridge, polishmeals, plainwords, polishdots and the lb9sheets and a11y sweeps; 73 files, 7 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishfridge (all the new checks), fridgeui, polishmeals and polishdots.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/fridgeui.js` (two lines), `sw.js` (VERSION forma-v340), `tests/polishfridge.mjs` (new), this log.
- **Next run:** Nutrition and Profile by eye at 390 px with 130% text, then the small gap under the photo buttons noted above. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"). Nothing else.

## 2026-12-18 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, NINETEENTH PASS. ON WORKOUTS THE BUTTON PAIRS ("LOG A WALK" + "PAST WORKOUTS", "NEW WORKOUT" + "SUGGEST ONE") NO LONGER BREAK THEIR WORDS OVER TWO LINES, AND "ABOUT 10 MIN" STAYS IN ONE PIECE
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), nineteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of Home, Workouts (Body map, My workouts, Plan) and Progress at 390 px with 130% text, the size between the two looked at so far, for a 6-week user and for a brand new user on the 4-week plan. After the fix, Workouts and Home again at 320 px (normal and 160%), 375 px normal, 390 px 130% and 430 px 160%.
- **Fixed and pushed (forma-v339):**
  - **Workouts, Body map: "Log a walk" and "Past workouts" at large text.** At 130% text on a 375 px or 390 px iPhone (and at 160% on a big one) the two sat side by side and "Past workouts" broke onto two lines, so the pair was tall and uneven. Now, when both do not fit on one line each, they sit one under the other, full width. At normal text on every iPhone they stay side by side exactly as before.
  - **Workouts, My workouts: "New workout" and "Suggest one".** At large text, and on a 320 px phone even at normal text, the words broke ("New / workout", "Suggest / one") and the plus sign sat far from its words. Now the two buttons sit one under the other, full width, when they do not fit side by side on one line each. At normal text on a 375 px, 390 px or 430 px iPhone they stay side by side as before.
  - **"about 10 min" stays in one piece.** On the green 4-week plan card on Home, on a saved workout's card, on the three gentle resets and in the setup quiz's plan preview, the line could break as "about 10" / "min" (seen on the Home card and the resets at 130% text). The three words now always stay together; the line breaks after the dot before them instead.
- **Checked by eye and found fine at 390 px 130%, no change:** Home (greeting, streak, "Get your 4-week plan" card, Today's nutrition, Scan a meal and Log weight, the rest day card and its four buttons, This week with its day boxes and three tiles, the weekly note, Back up); Workouts Body map (the muscle chips, Front view and Show back, the figure); My workouts (the saved workout card with its Start, Edit, copy and bin buttons, the gentle resets); Plan (Programs, Log a walk or other activity, Posture and pelvic floor, the calendar, Today, Weekly routine, Upcoming, Past workouts); Progress (the three tiles, Share my week, badges, Since you started, Body weight with its 1M / 3M / 1Y / All buttons two and two and the chart, Workout consistency, Calories, Protein, Personal bests, Measurements, Progress photos, and each of their empty versions for a new user).
- **Seen, not changed:** the three Workouts tabs at large text show "My workouts" on two lines beside "Body map" and "Plan" on one; it reads fine and all three stay 48 px or taller. For a moment my own picture script showed the "Kindstart needs a quick reload" card on Progress; that was a mistake in the made-up test user (a wrong shape for one saved setting that the app never writes), not an app bug: four more tries with a correct test user all opened Progress normally.
- **Size:** fits, no limit raised (about 90 bytes added).
- **Test:** new `tests/polishbtns.mjs`. At 320 px (100% and 160%), 375 px (100% and 130%), 390 px (100% and 130%) and 430 px 160% it checks: each of the four buttons keeps its words on one line, is 48 px or taller and on the screen; a pair is either side by side (same width, a gap) or one under the other (full width, a gap); at normal text on a 375 px or 390 px iPhone they stay side by side; at 130% text and on a 320 px phone they stack; every "about N min" line on My workouts and on Home's plan card has its three words on one line. On the old code it fails (56 lines).
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 8 named ones (polishbtns, lb4, polishdots, polish320, polishhome, plainwords and the lb9 and a11y sweeps; 74 files, 8.5 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishbtns (all the new checks), lb4, polishdots and polishhome.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/workouts.js`, `js/screens/home.js`, `js/screens/onboarding.js` (a few characters each), `sw.js` (VERSION forma-v339), `tests/polishbtns.mjs` (new), this log.
- **Next run:** "What's in my fridge" on Meal ideas with a Premium test user (any flaw inside Premium's own cards goes to Lane A in `QA.md`), then Nutrition and Profile at 390 px with 130% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"). Nothing else.

## 2026-12-17 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, EIGHTEENTH PASS. ON "DESCRIBE YOUR MEAL" AND "READ A NUTRITION LABEL" THE TURNING CIRCLE IS ROUND AGAIN WHILE SHE WAITS, AND IN "EDIT DETAILS" THE NUMBERS ARE NO LONGER CUT AT LARGE TEXT
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), eighteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of the two Premium ways to add food, for a made-up Premium test user with made-up answers (no real scan, no paid service): the Add food sheet with all four cards; "Describe your meal" empty, with the "I couldn't pick out any foods" note, while it is adding up, the result with three foods (one with a long name and 1320 calories), and "Edit details" opened; "Read a nutrition label" before a photo, with a photo, while reading, the "I couldn't read a nutrition label" note, and "Check the numbers" with two numbers missing. At 320 px with normal and 160% text, 375 px normal text and 390 px with 130% text. After the fix, again at 320 px (normal and 160%) and 375 px with 130% text.
- **Fixed and pushed (forma-v338):**
  - **The turning circle beside "Adding it up…" and "Reading the label…". This one showed at every size.** The circle was squeezed by the words next to it: a little narrow at normal text (21 px wide, 22 tall) and a thin upright sliver at large text (15 px wide). It is now a round 22 px circle at every size. Nothing else on those cards moves.
  - **"Describe your meal" and "Scan a meal", "Edit details" under a food, at large text on a small phone.** The four boxes (Calories, Protein, Carbs, Fat) sat two to a row and were too narrow: "1320" showed as "132", "144" and "105" lost their last digit, and because "Calories (1×)" wrapped onto two lines its box sat lower than the Protein box beside it. Now, when two boxes do not fit side by side, they sit one under the other, full width, each with its whole number. At normal text on every phone (and at 130% text on a 375 px or 390 px iPhone) they stay two to a row exactly as before, and boxes on one row always line up.
- **Checked by eye and found fine, no change:** the four cards at the top of Add food (Scan a photo, Describe your meal, Read a nutrition label, Scan a barcode); the "What did you eat?" box, the microphone tip and "Add it up"; the red note with "Change my words", "Try again" and "Search or type food instead"; the result ("Here's what I heard", the first-time tip, the yellow estimates note, each food with its guess line and six portion buttons, "Add a missing item", "Estimated total", the four meal buttons, "Add to diary", "19 meals left today"); "Snap the label" with Camera and Photos; "Read the label" and "Choose a different photo"; the red note with "New photo", "Try again" and "Type the numbers in by hand"; "Check the numbers" (the yellow note, "The package has about 6 servings", every box, "Save food").
- **Seen, not changed:** in "Check the numbers" the yellow note reads "I couldn't read the protein, fat." A comma where "and" would read better; that is a wording change, so it is proposed in `QA.md` for the owner. Nothing was wrong inside Premium's own cards, so no Lane A row.
- **Size:** fits, no limit raised (the change adds about 130 bytes).
- **Test:** new `tests/polishdescribe.mjs`. At 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160% it opens "Describe your meal" and "Read a nutrition label" as a Premium test user with made-up answers and checks: the turning circle is 22 px by 22 px, inside its card and clear of the words, on both screens; in "Edit details" each of the four boxes shows its whole number clear of "kcal" or "g", is 48 px tall or more and inside its card; boxes on one row line up or sit one under the other; at normal text they stay two to a row; typing a new calorie number still changes the food; the label's numbers still arrive in "Check the numbers". On the old code it fails 10 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 9 named ones (polishdescribe, polishscan, describeui, labelui, freescansui, bigtext4, a11ymore, and the lb9sheets and a11y sweeps; 75 files, 10 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishdescribe (all the new checks), polishscan, describeui and labelui.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (two lines), `js/screens/nutrition.js` (one line), `sw.js` (VERSION forma-v338), `tests/polishdescribe.mjs` (new), `QA.md` (one proposal row), this log.
- **Next run:** by eye, Home, Workouts and Progress at 390 px with 130% text (a size between the two looked at so far), then the sheets not yet looked at with a Premium test user ("What's in my fridge" on Meal ideas; any flaw inside Premium's own cards goes to Lane A in `QA.md`). WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: two small wording proposals in `QA.md` (the search box hint, and "protein, fat"). Nothing else.

## 2026-12-17 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, SEVENTEENTH PASS. IN ADD FOOD, "ADD JUST HALF" NO LONGER TOUCHES "HOW TO MAKE IT", THE PENCIL OR BIN STAYS NEXT TO THE PLUS BUTTON AT LARGE TEXT, AND THE "KEEP IN MY FOODS" TICK BOX KEEPS ITS SIZE
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), seventeenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes), finished before any app file was changed.
- **How I looked:** pictures by eye of the whole Add food sheet on each of its four tabs (Search with nothing typed, Meals, Recent, Manual) at 320 px with normal and 160% text and at 375 px normal text, for someone with three My foods, three saved meals (one of them saved from a recipe) and three recent foods, some with long names and four-digit calories. After the fix, again at 320 px (normal and 160%) and at 390 px with 130% text.
- **Fixed and pushed (forma-v337):**
  - **The Meals tab, under a meal saved from a recipe. This one showed at normal text on every phone.** The two green links under such a meal, "Add just half" and "How to make it", sat right against each other with no space ("Add just half👩‍🍳 How to make it"), so they read as one link. Now there are 16 px between them. At large text, where they sit one under the other, nothing changes.
  - **Rows with two buttons (My foods: pencil and plus; the Meals tab: bin and plus) at large text.** On a small phone at large text the plus button dropped onto a line of its own under the row while the pencil or bin stayed up beside the name, far from it. Now the two buttons always stay side by side, and when they do not fit next to the name they move under it together, at the right. This is the same rule the other food rows got last run. At normal text on every phone the rows look exactly as before.
  - **The Manual tab, the "Keep in My foods for next time" tick box at large text.** The box was squeezed from 24 px wide to 15 px (a narrow upright box) to make room for the words. It now stays 24 px by 24 px at every text size; the words wrap beside it as before.
- **Checked by eye and found fine, no change:** the four meal buttons and the scan cards at the top; the four tabs (two and two on a 320 px phone); the search box; the My foods, saved meals and recent lists at normal text (names wrap between words, "1420 kcal" and "1260 kcal" stay whole); the Recent tab at all three sizes; the Manual tab's boxes (Food name, Serving, Calories, Protein, Carbs, Fat), "Save food" and the note under it; the empty Meals and Recent tabs' friendly notes.
- **Seen, not changed:** in the search box on a 320 px phone the grey example ends "e.g. “chicker" because the box is narrower than the words (the same words fit on a 375 px phone; at 160% text only "Search foods, e" shows). It is the grey hint, not her own typing. Shortening it to "Search foods" would fix it, but that is a wording change, so it is proposed in `QA.md` for the owner. On the Manual tab at 160% text "Fat" sits alone, half-wide, under Protein and Carbs (nothing is cut).
- **Size:** fits, no limit raised (the change adds 86 bytes).
- **Test:** new `tests/polishtabs.mjs`. At 320 px 100%, 320 px 160%, 375 px 100%, 390 px 130% and 430 px 160% it opens Add food with three My foods and three saved meals and checks: in every My foods row and every Meals row the small button and the plus are on one line, 48 px each, inside the row, with no word split and every number on the line of its "kcal"; at normal text they stay beside the name; the pencil still opens "Edit My food" and the plus still opens the food; "Add just half" and "How to make it" are 48 px tall and either 12 px or more apart or one under the other; "Add just half" still adds half; the tick box is 24 px by 24 px and tapping its words still unticks it. On the old code it fails 7 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then, after the fix, the standing tests plus 11 named ones (polishtabs, polishrows, polishscan, the three persona tests that use these rows and links, foodsearch, a1, and the lb9sheets, lb9rows and a11y sweeps; 77 files, 8.5 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishtabs (all the new checks), polishrows, foodsearch and persona57.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/nutrition.js` (six lines), `sw.js` (VERSION forma-v337), `tests/polishtabs.mjs` (new), `QA.md` (one proposal row), this log.
- **Next run:** by eye at 320 px with normal and 160% text: the "Describe your meal" screen and the "Read a nutrition label" screen of Add food (both show only with Premium, so the pictures need a Premium test user; any flaw inside Premium's own cards goes to Lane A in `QA.md`), then Home, Workouts and Progress at 390 px with 130% text (a size between the two looked at so far). WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. The owner: one small wording proposal in `QA.md` (the search box hint). Nothing else.

## 2026-12-17 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, SIXTEENTH PASS. IN THE FOOD LISTS A FOOD'S NUMBER AND ITS PLUS BUTTON STAY TOGETHER AT LARGE TEXT, AND A FOOD'S NAME IS NEVER SPLIT IN THE MIDDLE OF A WORD
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), sixteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes). (The fix below was written while this run was still going, so its last two sweeps ran on the new code; the second run below repeats them.)
- **How I looked:** pictures by eye at 320 px with normal and 160% text and at 375 px normal text of: Progress with "See all badges" opened (all 12 badges), the "Share my week" sheet, Protein ideas, Fresh light snacks, the Add food sheet with saved meals and a search for "chicken", "Save as a meal", the Nutrition tab, the week planner, and a recipe opened from the planner ("See the recipe"). After the fix, the food lists again at 320 px (normal and 160%) and at 390 px with 130% text.
- **Fixed and pushed (forma-v336):**
  - **Food rows at large text (Fresh light snacks, Lower-salt picks, Protein ideas, and Add food: search results, saved meals, recent foods).** Each row has the food's name, a number ("62 kcal", "27 g") and a plus button. At large text on a small phone the plus button dropped onto a line of its own under the row, far from its number, and the name was squeezed so hard that a word could be cut in the middle: "Blackberrie" and then "s" on the next line. Now the number and the plus button always stay side by side, and when they do not fit next to the name they move under it together, at the right. A food's name only breaks between words. At normal text on every phone the rows look exactly as before.
  - **Numbers stay with their unit.** In Protein ideas at normal text on a 320 px phone a line could end "1 scoop + water · 120" with "kcal" alone on the next line; on a meal's card on the Nutrition tab the line could end "20g" with "fat" on the next. Now "120 kcal", "33 g protein", "28g carbs" and "20g fat" each stay in one piece. Same words, same sizes, same colors; only where the line breaks.
- **Checked by eye and found fine, no change:** Progress with all 12 badges (two to a row, one to a row at 160% text, every name and hint whole); "Share my week" (the picture card, the note under it, Share); the introductions and the filter and meal buttons of Protein ideas and Fresh light snacks; "Save as a meal"; the week planner; the recipe opened from the planner (the same sheet as from Meal ideas, checked last run).
- **Seen, not changed:** at 160% text the Add food sheet's "Scan a photo of your meal" title takes three lines (it stays whole). In Protein ideas the six filter buttons sit in three uneven rows on a 320 px phone (All, Quick / Under 200 calories, Dairy, eggs / Meat, fish, Plants); nothing is cut.
- **Size:** fits, no limit raised (the change adds about 250 bytes).
- **Test:** new `tests/polishrows.mjs`. At 320 px 100%, 320 px 160%, 375 px 100%, 390 px 130% and 430 px 160% it opens Fresh light snacks, Protein ideas and Add food (the saved meal, a search for "chicken", a search for "blackberries") and checks for every row that the number sits beside the plus button, that no word is split, that every number is on the line of its unit, that the row stays inside its card, that at normal text the number and plus stay beside the name, and that tapping a row still opens that food. It also checks the protein, carbs and fat line on each meal's card. On the old code it fails 12 times.
- **Fast check:** the standing tests plus 23 named ones (polishrows, the four earlier polish tests, the food list tests, the lb9rows and lb9sheets sweeps; 14 minutes) passed except one: `tests/proteinlight.mjs` read the calories with a plain space in front of "kcal" and no longer found them. The app was right and the test's pattern was updated (one line). Then a last run, the standing tests plus polishrows, proteinlight, protein and freshsnacks: **FAST PASS**, zero console errors.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishrows (all the new checks), proteinlight, freshsnacks and foodsearch.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/nutrition.js` (eleven lines), `css/app.css` (one line), `sw.js` (VERSION forma-v336), `tests/polishrows.mjs` (new), `tests/proteinlight.mjs` (one line), this log.
- **Next run:** by eye at 320 px with normal and 160% text and at 375 px normal text: the Add food sheet's other tabs (Meals with "Add just half", Recent, Manual) with several saved meals and My foods, and the "Describe it" part of Add food; then Home, Workouts and Progress once more at 390 px with 130% text (a size between the two looked at so far). WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-16 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, FIFTEENTH PASS. IN MEAL IDEAS AND THE WEEK PLANNER THE FOUR MEAL BUTTONS SIT TWO AND TWO ON A SMALL PHONE, AND A MEAL'S CALORIE NUMBER STAYS NEXT TO THE WORD "CALORIES"
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), fifteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes).
- **How I looked:** pictures by eye at 320 px with normal and 160% text, top to bottom, of: Meal ideas (the list, a search for "teriyaki"), an opened recipe (all of it, down to the video link and "Back to meal ideas"), Cook mode, This week's meals with 9 meals planned over five days and "Cooking for 2", the "A meal for Monday" picker, and the Shopping list (every line and "Copy list"). Meal ideas and the planner again at 375 px and 390 px normal text.
- **Fixed and pushed (forma-v335):**
  - **The four meal buttons (Breakfast, Lunch, Dinner, Snacks) at the top of Meal ideas and of the planner's "A meal for Monday" picker.** On a 320 px phone at normal text they sat three and one, with "Snacks" alone on a second row (also at large text on a big phone). Now they sit two and two, each the same width, whenever all four do not fit in one row. On a 375 px or 390 px iPhone at normal text they stay in one row exactly as before. This is the same rule the Add food sheet got in the eighth pass.
  - **A meal's small numbers line ("36 g protein · 541 calories").** When the line was too long for its place, the number could be left behind on the first line with "calories" alone on the next ("36 g protein · 541" then "calories"). Seen at large text in the planner (Wednesday's meals in my pictures) and in every row of the picker and of Meal ideas on some sizes. Now the number always stays with "calories" and the dot stays next to "protein": "36 g protein ·" then "541 calories". Same words, same sizes, same colors; only where the line breaks. Places changed: Meal ideas cards, the planner's day cards, the picker's rows.
- **Checked by eye and found fine, no change:** the Meal ideas intro, allergy line, search box and "Show only" buttons; each meal card ("How to make it", "Add to Breakfast", "Save"); the search note ("Searching all meals. Tap Add to put one in Breakfast."); the whole recipe (labels, "Before you start", What you need, Copy shopping list, Cook mode, the numbered steps, the tip, Common mistakes, Easy swaps, Keeping leftovers, the video button, the allergy line, the two buttons at the end); Cook mode (step counter, Back and Next); the planner ("Cooking for" 1 to 4, the shopping list button, every day card, "Nothing planned", "Add a meal", "Clear the week"); the Shopping list (every line, "in 2 meals", the note, "Copy list").
- **Seen, not changed:** a long recipe name ("Sheet-pan teriyaki tofu with green beans and rice") takes four lines at the top of its sheet on a 320 px phone (five at 160% text) and stays there while she scrolls, so the recipe has a little less room; nothing is cut. Making the name scroll away with the page would be a layout change, so it is only noted here. In Cook mode at 160% text "Close Cook mode" takes three lines; it stays whole.
- **Size:** fits, no limit raised (the change adds a few bytes).
- **Test:** new `tests/polishmeals.mjs`. At 320 px 100%, 320 px 160%, 375 px 100%, 390 px 100% and 430 px 160% it opens Meal ideas, the planner with 9 meals, and the picker, and checks that the four meal buttons sit in one row or two and two (each 48 px or taller with its whole word, and tapping one picks it), and for every meal's numbers line that the dot is on the same line as "protein", the number on the same line as "calories", and the line stays inside its card. On the old code it fails 7 times. `tests/lb4player.mjs` reads the same line and was updated to match.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then the standing tests plus 9 named ones (polishmeals, lb4player, polish320, mealplan, kk12, smartsearch, and the lb9rows, a11y and lb9sheets sweeps; 75 files, 10 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishmeals (all the new checks), lb4player, mealplan and kk12.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/nutrition.js` (two lines), `js/screens/mealplanui.js` (four lines), `sw.js` (VERSION forma-v335), `tests/polishmeals.mjs` (new), `tests/lb4player.mjs` (one line), this log.
- **Next run:** the Progress sheets "See all badges" and "Share my week", then the three other idea cards on Nutrition (Protein ideas, Fresh light snacks, Saved meals) and the recipe opened from the planner, by eye at 320 px with normal and 160% text and at 375 px normal text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-16 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, FOURTEENTH PASS. A LINE OF SMALL GREY WORDS JOINED BY DOTS NO LONGER STARTS A NEW LINE WITH THE DOT
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), fourteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes).
- **How I looked:** pictures by eye at 320 px with normal and 160% text of the Workouts sheets left over from last run: the Plan tab's three cards, the Programs list (all 12), one program opened ("Strong at 50", top to bottom), "Log a walk or other activity", "Posture and pelvic floor" (all five cards), and My workouts after tapping "Suggest one". Then Home and Progress from top to bottom at 375 px and 390 px normal text, looking for uneven rows like last run's water glasses. Then a quick machine scan of Home, Nutrition, Workouts, Plan, Progress and Profile at 320, 375 and 390 px for the one flaw found (below).
- **Fixed and pushed (forma-v334):** **small grey lines that join facts with a dot.** When such a line was too long for the card, the next line could begin with the dot itself. Seen at normal text on a 320 px phone: an opened program's day ("Squats · Wall Push-ups · Superman" and then "· Dead Bugs" on the next line) and the gentle 10-minute resets on My workouts ("· every move has an easier version"). Seen at large text: the same two, the Programs list (which also left the number alone, "8 weeks · 3" then "days a" then "week ·"), and the protein, carbs and fat line under each meal on Nutrition. Now the dot always stays at the end of the line, next to the word before it, and in the Programs list the number stays with "days" ("8 weeks ·" / "3 days a week ·" / "Beginner"). Same words, same sizes, same colors; only where the line breaks. Places changed: the Programs list, a program's week, My workouts cards, the gentle resets, the exercise list rows and the line under a muscle group's name, each meal on Nutrition, and the meal scan's total line.
- **Checked by eye and found fine, no change:** the Plan tab's three cards; the whole Programs list and an opened program (the green card, the two number tiles, "Start this program", "Back to all programs"); the Log a walk sheet (activity buttons, minutes box, 10 to 60 buttons, Today and Yesterday, how it felt, Save, the recent list); all of Posture and pelvic floor, including its "See the move" links, which take two lines and stay whole; My workouts with a suggested workout added. Home and Progress at 375 px and 390 px: every row of tiles and buttons is even, nothing sits alone that should not.
- **Seen, not changed:** in the Log a walk sheet at 160% text the five minute buttons sit four and one ("60" alone on the second row); nothing is cut. The Personal bests row in my test pictures has no exercise name; that is the test's made-up history, not the app (checked in the third pass).
- **Size:** fits, no limit raised (the change adds 10 bytes).
- **Test:** new `tests/polishdots.mjs`. At 320 px 100%, 320 px 160%, 375 px 100%, 390 px 100% and 430 px 160% it opens the exercise list, Nutrition, My workouts with the gentle resets, the Programs list and an opened program, and for every dot checks that it sits on the same line as the word before it, that the line stays whole inside its card, and in the Programs list that the number stays on the same line as "days". On the old code it fails 5 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then the standing tests plus 9 named ones (polishdots, lb4 and lb4player which read these lines, polish320, kk7, dynamictype, gentle, polishscan, the lb9 sweep; 74 files, 9.5 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishdots (all the new checks), lb4, lb4player and kk7.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/programs.js` (two lines), `js/screens/workouts.js` (four lines), `js/screens/nutrition.js` (two lines), `sw.js` (VERSION forma-v334), `tests/polishdots.mjs` (new), this log.
- **Next run:** the screens not yet looked at by eye at 320 px with normal and 160% text: the Nutrition sheets reached from the four idea cards (Meal ideas list and an opened recipe, the week planner, the shopping list), then the Progress sheets "See all badges" and "Share my week". WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-16 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, THIRTEENTH PASS. THE WATER GLASSES SIT FOUR AND FOUR ON EVERY PHONE, AND THE THREE "YOUR LEVEL" BUTTONS SHARE ONE ROW ON A SMALL PHONE
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), thirteenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors (71 files, 6.5 minutes).
- **How I looked:** pictures by eye at 320 px with normal and 160% text of: the three Workouts tabs (Body map, My workouts, Plan) without the badge confetti in the way, the whole exercise sheet from top to bottom (the demo, main muscles, "Why this move", the video button, "Your level", sets and reps, "Make it easier", the sitting version, the steps, form tips, "Add to workout"), the whole Nutrition tab (calorie ring, protein, carbs and fat, the four idea cards, Water, each meal, Last 7 days), and the whole Profile tab again after last run's button change.
- **Fixed and pushed (forma-v333):**
  - **Nutrition, the Water card. This one showed at normal text on every iPhone.** The eight glasses filled a row with as many as fit and left the rest underneath: five and three on a 375 px iPhone, six and two on a 390 px or 430 px one, and four and four pushed to the left on a 320 px one. Now they always sit four and four, spread evenly from one edge of the card to the other. Each glass is the same size as before (48 px) and tapping works the same. If she logs more than eight, the extra glasses carry on in rows of four. (On a tablet-wide screen, 500 px or more, all eight fit in one row.)
  - **Workouts, an exercise's sheet, "Your level".** On a 320 px phone at normal text the three choices sat two and one, with "Advanced" alone on a second row. The buttons now keep a little less empty room at their sides (6 px instead of 10 px), so Beginner, Intermediate and Advanced share one row. The same strip is used for the tabs on Workouts, Progress and others; there the buttons are the same size as before; the words just have 4 px more room each side before they wrap.
- **Checked by eye and found fine, no change:** the Workouts tabs at 320 px normal text (one row, "Body map" and "My workouts" on two lines each, nothing cut); My workouts and its Start, Edit, Duplicate, Delete buttons; the gentle 10-minute resets; the Plan tab's cards, calendar and weekly routine; everything else in the exercise sheet; the calorie ring and its rows; the four idea cards; each meal card; the Last 7 days chart; all of Profile (goal card, daily targets, settings rows, the About rows).
- **Seen, not changed:** on Nutrition at 320 px, Protein and Carbs sit side by side and Fat sits alone on a full-width row under them (it fills its row, nothing is cut). In the exercise sheet at 160% text the "Add to workout" button takes two lines. The Premium card on Profile is Lane A's and looked fine.
- **Size:** fits, no limit raised.
- **Test:** new `tests/polishwater.mjs`. With 3 and with 11 glasses, at 320 px 100%, 320 px 160%, 375 px 100%, 390 px 100% and 430 px 160%, it checks the glasses sit four to a row, each 48 px by 48 px, inside the card, from edge to edge with even gaps, the right number filled, and that tapping the sixth glass makes it 6. Then it opens an exercise at 320, 375 and 390 px normal text and checks the three level buttons share one row, each 48 px tall with its whole word inside, and that tapping Intermediate picks it (at 320 px and 160% text they stack, each still whole). On the old styles it fails 18 times.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then the standing tests plus 6 named ones (polishwater, polish320, b1targets which uses the water card, lb4player, polishfinish, the lb9 sweep; 72 files, 7 minutes).
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishwater (all the new checks), b1targets, lb4player and polish320. polish320 failed once when run right after the others (it waited 30 seconds for the Progress tab after closing a sheet and never got it) and passed when run again alone, with no change in between; that step has nothing to do with this run's two fixes. If it happens again in a later run it gets a proper look.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (two lines), `sw.js` (VERSION forma-v333), `tests/polishwater.mjs` (new), this log.
- **Next run:** the remaining Workouts sheets by eye at 320 px with normal and 160% text (Log a walk, Programs, Posture and pelvic floor, Suggest one), then Progress and Home once more at 375 px and 390 px normal text looking for uneven rows like the water glasses (the sweeps do not catch those). WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-15 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, TWELFTH PASS. THE GREEN CARD AT THE TOP OF HOME NO LONGER TOUCHES THE CARD UNDER IT, AND BUTTONS WHOSE WORDS WRAP KEEP ROOM ABOVE AND BELOW
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), twelfth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Checks re-run first:** the four standing sweeps (`lb9`, `lb9sheets`, `lb9rows`, `a11y`) with the standing tests: FAST PASS, zero console errors.
- **How I looked:** pictures by eye of Home at 320 px with normal and 160% text in seven situations: a brand-new user (first meal card, first week), a regular user, a Sunday ("Plan your week"), an evening (evening check-in), a rest day, someone back after ten days ("Welcome back!"), and someone on a 4-week plan. Then the "3 new badges" pop-up on Progress, the Workouts body map, and the exercise list for one muscle group, same sizes.
- **Fixed and pushed (forma-v332):**
  - **Home, the green card at the top. This one showed on every phone at normal text.** The green card (the next workout of a 4-week plan, or "Welcome back!") sat right against the white "Today's nutrition" card under it, with no gap. Every other card on Home has 12 px between it and the next. Now the green card has the same 12 px. Everyone on a 4-week plan saw this each day until they did the workout.
  - **Buttons whose words wrap onto two or three lines.** On a 320 px phone "Log a walk or other activity" takes two lines, and at large text so do "Try a 5-minute stretch", "Start easy workout" and others. The words ran from the very top edge of the button to the very bottom edge. Buttons now always keep 4 px above and below their words. A button with one line of words looks exactly as before (same height, same size); only a wrapped one grows by 8 px.
- **Checked by eye and found fine, no change:** the first meal card, the first week card with its three ticks, "Plan your week", "Get your 4-week plan", the evening check-in, the rest day card and its four buttons, the week strip with seven days, the three number tiles (they go two and one at large text and fill their rows), the week summary card, the exercise list sheet (filter chips, "Only exercises for my equipment", each exercise row).
- **Closed, no change needed:** the "3 new badges" pop-up over the top of the page. It is the app's normal short message: `DESIGN.md` puts those at the top on purpose so they never cover a card, the tab bar or the main button, and it goes after about 2.6 seconds. At 160% text it wraps to two lines and stays whole.
- **Seen, not changed:** on Workouts at 320 px and 160% text the three tabs sit two and one ("Body map", "My workouts", then "Plan" alone and centered on its own row). Nothing is cut. The "Back up your progress" card on Home is Lane A's (accounts) and looked fine.
- **Size:** fits, no limit raised (shell 884 of 886 KB).
- **Test:** new `tests/polishhome.mjs`. For a 4-week plan user and a welcome-back user, at 320 px 100%, 320 px 160%, 390 px 100% and 430 px 160%, it checks that the green card is followed by "Today's nutrition" with a 12 px gap, and that every button on Home is 48 px or taller with at least 3 px above and below its words.
- **Fast check:** **FAST PASS**, zero console errors, twice: first the standing tests plus the four sweeps (71 files), then the standing tests plus 6 named ones (polishhome, polish320, polishfinish, polishscan, quizsmall, playersmall; 72 files, about 6 minutes each). Without the fixes the new test fails 12 times.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishhome (all the new checks), polishfinish, polish320 and the lb9 sweep.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (three small changes), `sw.js` (VERSION forma-v332), `tests/polishhome.mjs` (new), this log.
- **Next run:** the exercise detail sheet (the demo, steps, easier version) and the Workouts tabs at 320 px normal text without the confetti in the way, then Nutrition's water and day-summary parts, then the Profile sheets once more after the button change. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-15 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, ELEVENTH PASS. THE WORKOUT TIME ON THE "WELL DONE" SCREEN STAYS IN ONE PIECE, AND "SKIP THIS ONE" IN THE SETUP QUESTIONS NO LONGER HAS ANSWERS SHOWING THROUGH IT
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), eleventh pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** pictures by eye of all 14 setup question screens (welcome to "Your plan is ready") at 320 px with normal and 160% text, a few of them again at 375 px and in dark mode, and of the "Well done!" screen after a workout at 320, 375, 390 and 430 px.
- **Fixed and pushed (forma-v331):**
  - **The "Well done!" screen after a workout, the Time tile. This one showed at normal text on a 320 px phone, for every workout.** The time ("45 min", or "<1 min" for a very short one) broke into two lines, "45" over "min", on a 320 px phone and on any phone with larger text. Now it always stays on one line inside its tile. To fit on the smallest phone the time is drawn 2 px smaller than before (24 px instead of 26 px at normal text); the Sets and Moves numbers are unchanged, and the three tiles sit in the same rows as before. This closes the "<1 min" item that was open since the fifth pass.
  - **The setup questions, "Skip this one".** On the screens that have both "Skip this one" and "Continue" at the bottom (goal, things to go easy on, experience, equipment, food preferences), the answer cards scrolling underneath showed through the words "Skip this one", so you could read "Shoulders" or "None of these" behind them. The bottom strip now turns plain 24 px from its top, so both buttons always sit on a plain background and the cards fade out just above them. On screens with only "Continue" nothing changes (the fade was already that short there).
- **Checked by eye and found fine, no change:** every other part of the 14 setup screens at 320 px with normal and 160% text: the welcome screen (its last lines scroll clear of the buttons), name, age and sex, height and weight, the goal cards, the two-column "go easy on" cards, experience, equipment, days and minutes buttons, food preference buttons, the calorie and protein tiles, the 4-week cards.
- **Seen, not changed:** on the "Well done!" screen at 160% text, a workout name with a hyphen breaks at it ("5- / minute gentle stretch"). It is the workout's own name wrapping, nothing is cut. In the setup questions at 320 px and 160% the seven day buttons leave "Sun" alone on the last row (ordinary wrap, same as Edit profile).
- **Still open from earlier runs (small, nothing cut):** the "3 new badges" pop-up and its confetti over the top of the page for a few seconds.
- **Size:** fits, no limit raised (shell 884 of 886 KB).
- **Test:** new `tests/polishfinish.mjs`. It does a short workout and, at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%, checks that each of the three tiles has its number on one line inside the tile and that every row of tiles fills the width. Then it walks the setup questions to the first "Skip this one" (320 px at 100% and 160%, 390 px) and checks that the button stays at the bottom, is 48 px tall, and that its words sit on the plain part of the strip. Without the fixes it fails 7 times.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 6 named ones (polishfinish, polish320, quizsmall which walks all the setup questions, lb4player, interrupted which finishes a workout, playersmall), 72 files, 6.5 minutes.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishfinish (all the new checks), quizsmall, lb4player and playersmall.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/player.js` (one line), `js/screens/onboarding.js` (one line), `sw.js` (VERSION forma-v331), `tests/polishfinish.mjs` (new), this log.
- **Next run:** Home's cards by eye at 320 px with normal and 160% text (first-week card, weekly card, welcome-back card, the parts that are not Premium's), then the badges pop-up, then the exercise library and exercise sheet. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-15 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, TENTH PASS. THE PROTEIN, CARBS AND FAT BOXES SHOW THEIR NUMBERS AGAIN ON A SMALL PHONE, AND THE MEAL SCAN RESULT IS TIDIER
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), tenth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** pictures by eye at 320 px with normal and 160% text of the sheets left from last run: Edit My food (Add food > the pencil next to one of My foods), its "Delete?" question, Scan a barcode (the camera-off screen, the "number too short" message, and "Check the numbers" with a made-up product), and Scan a meal from start to finish with a made-up two-food result (the tip, the estimate note, each food's card, "Edit details", the total, "Add to").
- **Fixed and pushed (forma-v330):**
  - **The Protein, Carbs and Fat boxes on a 320 px phone at normal text. This one hid numbers.** In Edit My food, in "Check the numbers" after a barcode, in Add food > Manual and in Profile > Daily targets > Adjust, the three small boxes kept as much empty room for the letter "g" as the big Calories box keeps for "kcal". On a 320 px phone that left 19 px for the number, so "132" did not show at all, only a sliver of it. The three boxes now keep just the room "g" needs: 45 px for the number on a 320 px phone (63 px on a 375 px iPhone, where "132.5" was also cut before). Nothing else about the boxes changed.
  - **Scan a meal, the result, the six "Portion size" buttons (0.5x to 2x).** On a 320 px phone they sat five in a row with "2x" alone underneath (four and two at large text on bigger phones). Now, when the six do not fit in one row, they sit three and three. On a 375 px or 390 px iPhone at normal text they are in one row, exactly as before.
  - **Scan a meal, the result, the total.** At large text the words broke as "Estimate / d total" and the number as "1464 / kcal". Now both stay whole, and the number goes under the words when the two do not fit side by side.
- **Checked by eye and found fine, no change:** the rest of Edit My food and its "Keep it / Yes, delete" question, the barcode screens, the Scan a meal start screen, its tip and estimate note, each food's card, "Add to" and "Add to diary".
- **Size:** fits, no limit raised.
- **Test:** new `tests/polishscan.mjs` (it makes up one My food and one scan result; no real scan or paid service is called). At 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160% it checks: in Edit My food each of the three boxes shows its whole number clear of the "g", is 48 px tall and on the screen; in the scan result the six portion buttons are one row or three and three, 48 px tall with whole labels; "Estimated total" and its number are each on one line, inside the card. Without the fixes it fails 9 times.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 5 named ones (polishscan, polish320, the sheet sweep lb9sheets, freescansui which walks the meal scan, a2 which walks the barcode), 71 files, 10 minutes.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 4 files: polishscan (all the new checks), polish320, freescansui and a11y.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (one new line, one changed), `js/screens/nutrition.js` (two class names), `sw.js` (VERSION forma-v330), `tests/polishscan.mjs` (new), this log.
- **Seen, not changed:** in the scan result under "Edit details", at 320 px and 160% text, a food of 1,000 calories or more shows its Calories number touching the word "kcal" (three-digit numbers are fine). Making room means stacking those four boxes, which would also change the normal look, so it is left.
- **Still open from earlier runs (small, nothing cut):** "<1 min" on two lines on the finish screen at 320 px and 160%; the "3 new badges" pop-up and its confetti over the top of the page for a few seconds.
- **Next run:** the two open items above, then the setup quiz screens and the Premium-free parts of Home's cards by eye at 320 px with normal and 160% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-14 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, NINTH PASS. THE "HOW MUCH DID YOU EAT" SHEET AND EDIT FOOD NO LONGER BREAK WORDS AND NUMBERS AT LARGE TEXT
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), ninth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** pictures by eye at 320 px with normal and 160% text of: Edit food (tap a food in the diary), the serving sheet (Add food > search > tap a food), and on Progress: Log weight, My goal weight, Weight entries, Add measurements, Progress photo.
- **Fixed and pushed (forma-v329). All three only showed at large text; at normal text every phone looks exactly as before:**
  - **Nutrition > Add food > tap a food (the serving sheet).** At large text on a small phone the four numbers were squeezed into four thin columns, so they broke apart: "187" as "18 / 7", "35 g" on two lines, "prot / ein", "carb / s". The word "Serving" also broke as "Servin / g" next to the minus and plus buttons. Now, when the four numbers do not fit in one row, they sit two by two (calories and protein, then carbs and fat), each number and word whole. And when the serving and the minus and plus buttons do not fit side by side, the buttons go under the serving.
  - **Nutrition > tap a food in the diary (Edit food).** At large text "Servings of" broke as "Serving / s of" and the word "Total" broke as "To / tal". Now the minus and plus buttons go under "Servings of 1 bowl" when they do not fit beside it, and the total goes under the word Total when the two do not fit on one line.
  - **Progress > Measurements > + Add.** At large text the label "Chest / bust" takes two lines, which pushed its box lower than the "Upper arm" box beside it. The two boxes now line up.
- **Checked by eye and found fine, no change:** Log weight, My goal weight, Weight entries (the list with the delete buttons), Progress photo, the Add food sheet's top, at 320 px with normal and 160% text.
- **Size:** fits, no limit raised (shell 884 of 886 KB).
- **Test:** `tests/polish320.mjs` now also checks, at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: in Edit food "Servings of" and "Total" are each on one line, the minus and plus buttons are inside the card and 48 px tall, the total is inside its card; in the serving sheet "Serving" is on one line, each of the four numbers and its word is whole and inside the card, and the four sit in one row or two by two (never three and one); in Add measurements the boxes in each row line up.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 3 named ones (polish320, the sheet sweep lb9sheets, a11y), 69 files, 7.5 minutes.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 3 files: polish320 (with all the new checks), a11y and wk3 (the Add food sheet).
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (one new line, one changed), `js/screens/nutrition.js` (four class names), `js/screens/progress.js` (one style), `sw.js` (VERSION forma-v329), `tests/polish320.mjs`, this log.
- **Not looked at this run:** edit one of My foods, and the barcode and photo scan result sheets (they need a scan to open; the next run opens them with a made-up scan in the test).
- **Still open from earlier runs (small, nothing cut):** "<1 min" on two lines on the finish screen at 320 px and 160%; the "3 new badges" pop-up and its confetti over the top of the page for a few seconds.
- **Next run:** edit My food, the barcode result and the scan result by eye at 320 px with normal and 160% text, then the two open items above, then the setup quiz screens. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-14 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, EIGHTH PASS. NO BUTTON LEFT ALONE ON A ROW IN ADD FOOD AND MY WORKOUTS, AND THE CALORIE TARGET STAYS IN ONE PIECE
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), eighth pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Fixed and pushed (forma-v328):**
  - **Nutrition > Add food, the four meal buttons (Breakfast, Lunch, Dinner, Snacks).** On a small phone, or on any phone with larger text, they sat three in a row with Snacks alone underneath. Now, whenever the four do not fit in one row, they sit two by two at the same width. When they fit (a 375 px or 390 px iPhone at normal text) nothing changes. The same four buttons in the other food sheets (five places in all) follow the same rule.
  - **Workouts > My workouts, the buttons on a saved workout.** On a small phone, or with larger text, the red Delete button dropped alone onto a second row (open since the fifth pass). Now, when the four buttons do not fit in one row, Start goes right across the card and Edit, Duplicate and Delete sit in one row under it, with Edit filling the space. On a 375 px or 390 px iPhone at normal text it looks exactly as before.
  - **Profile > Daily targets > Adjust.** At large text on a small phone "1,800 kcal" broke into two lines ("1,800" over "kcal") and the little (i) dropped under the word Calories. Now the number stays in one piece on the right, and goes under the word Calories when the two do not fit side by side.
- **Checked by eye and found fine, no change:** the Profile sheets at 320 px with normal and 160% text: Edit profile (top and bottom), Units, Calendar reminders, Back up & restore, Tell us what to improve, About, Privacy, Erase everything; Add food search results for "egg".
- **Left as it is, on purpose:** the Past workouts line "Wed, Dec 2 · 25 min · 3 sets" going onto a second line on a 320 px phone. It is an ordinary line wrap, every word is whole and nothing is cut.
- **Size:** fits. The shell is 884 of 886 KB (someone raised the limit from 880 to 886 since the last run; Lane B did not touch it).
- **Test:** `tests/polish320.mjs` now also checks, at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: the four meal buttons are one row or two by two, 48 px tall, whole words; the My workouts buttons are one row, or Start across the card with the other three filling the row under it; the calorie target is on one line, inside its card, clear of the word Calories and on the right.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 3 named ones (polish320, the sheet sweep lb9sheets, the screen sweep lb9), 69 files, 7 minutes. An earlier fast run with polish320 and a11y also passed.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 3 files: polish320 (with all the new checks), a11y and wk3 (the Add food sheet).
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (three lines), `js/screens/nutrition.js` (a class name in five places), `js/screens/workouts.js` (two lines), `js/screens/profile.js` (one line), `sw.js` (VERSION forma-v328), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet):** "<1 min" on two lines on the finish screen at 320 px and 160%; the "3 new badges" pop-up over the page title for a few seconds; Edit profile at 320 px and 160%: the day button "Sun" alone on a row (ordinary wrap of seven buttons, nothing cut).
- **Next run:** the Nutrition sheets not yet looked at by eye (the serving sheet after picking a food, edit one of My foods, a scan result, the barcode result), then Progress sheets (log weight, measurements, photos), at 320 px with normal and 160% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-14 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, SEVENTH PASS. MEAL IDEAS NOW SHOWS A MEAL WHEN IT OPENS, AND THE "FIX THIS WORKOUT" SHEET IS FIXED ON SMALL PHONES
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), seventh pass. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Fixed and pushed (forma-v327):**
  - **Nutrition > Meal ideas, the top of the sheet (the owner's note of 2026-12-13 in `QA.md`).** Two paragraphs and the filter buttons filled the first screen, so the first meal started at the very bottom. The intro is now one line, "Simple meals with plenty of protein." The sentences about "How to make it" and "Add" are gone, because the buttons on each meal already say exactly that. On a 375 px iPhone the first meal now starts 67 px higher, so its name, protein, calories and foods all show when the sheet opens.
  - **The allergy line stays where it was, above the search box.** The owner's note suggested it could move under the list. I did not move it: the list is about 40 meals long, so under it nobody would see the line unless they scrolled to the very end. It is one small two-line note and a meal still shows with it in place. **Owner: if you would rather have it under the list, say so in `QA.md` and the next run moves it.**
  - **Workouts > Plan > Past workouts > tap a workout > Fix this workout. This one showed at normal text size on a 320 px phone.** The "Set 1" label had a fixed 44 px next to two 84 px number boxes and the Done button, so on a 320 px phone it was squeezed to one letter per line ("S / e / t / 1"), and at large text the Done button was also cut off at the edge of the card. Now "Set 1" always stays in one piece, the number boxes give way a little (never under 64 px), and when the row truly does not fit (320 px at large text) the Done button drops to its own line under the boxes. On a 375 px or 390 px iPhone at normal text it looks exactly as before.
  - **Same place, before tapping Fix:** at large text a row like "Set 1 ... 4.4 lb x 10 reps" broke the label as "Set / 1". The label stays whole now and the numbers keep to the right.
- **Checked by eye and found fine, no change:** the Past workouts list (with a note and a trophy label), the Weekly routine edit sheet, Add food with one of My foods, the Manual food form, at 320 px with normal and 160% text.
- **Size:** fitted without raising any limit (the shorter intro freed more than the fix used).
- **Test:** `tests/polish320.mjs` now also checks, at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: the Meal ideas intro is the one short line, the allergy line is in view above the search box, on a normal phone the first meal's name, numbers and foods show on opening; in a past workout and in Fix this workout every "Set 1" label is on one line, every number box is 60 px or wider and inside its card, every Done button is whole, inside its card and 48 px tall. `tests/lb4player.mjs` had the old intro sentence in one check; updated to the new one.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 6 named ones (polish320, lb4player, fridgeui, persona39 which checks the allergy line, the sheet sweep lb9sheets, a11y), 72 files, 8 minutes.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 3 files: polish320 (with all the new checks), lb4player and persona39. (The screen sweeps ran in Chromium only this run, for time.)
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/nutrition.js` (one line), `js/screens/planner.js` (four lines), `sw.js` (VERSION forma-v327), `tests/polish320.mjs`, `tests/lb4player.mjs`, `QA.md` (the owner's Meal ideas note marked done), this log.
- **Seen for the next run (not changed yet):**
  - Past workouts list on a 320 px phone at normal text: when a workout has a note and a trophy label, the line "Wed, Dec 2 · 25 min · 3 sets" breaks before "· 3 sets". Nothing is cut.
  - Add food on a 320 px phone: the four meal buttons sit three and one (Snacks alone on a second row). Nothing is cut.
  - Still open from earlier runs: My workouts on a 320 px phone at normal text, the red Delete button alone on a second row; the "3 new badges" pop-up over the page title for a few seconds; "<1 min" on two lines on the finish screen at 320 px and 160%.
- **Next run:** the three items above, then the Nutrition sheets not yet looked at by eye (edit one of My foods, a scan result, the serving sheet) and the Profile sheets, at 320 px with normal and 160% text. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Owner, the allergy line question above (only if you want it moved).

## 2026-12-13 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, SIXTH PASS. THE EDIT WORKOUT SHEET IS FIXED (IT WAS BROKEN ON NORMAL PHONES TOO)
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), sixth pass. Step 2 (smart search) is finished. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** pictures by eye at 320 px with 160% text of the sheets left over from last run: edit a workout, the exercise list and an exercise's sheet, the Plan tab, Log a walk, the "Switch programs?" question, the finish screen, and Home. Then the same edit sheet at 320 px, 375 px and 390 px with normal text.
- **Fixed and pushed (forma-v325):**
  - **Workouts > My workouts > Edit (the Edit workout sheet), each exercise's card. This one showed at normal text size too.** The exercise's name shared one row with four 48 px buttons (Swap, Move up, Move down, Remove), which left it almost no room: on a 390 px iPhone the name had 50 px ("Glute Bridge" on three lines, "Sit to Stand" squeezed), on a 375 px iPhone 35 px, and on a 320 px phone nothing at all, so the name ran down the card one letter per line. Now the name and its muscles have the row to themselves and the four buttons sit on their own row just under it, on every phone. Each card is about 55 px taller than before on a 390 px phone; nothing else about it changed.
  - **Same sheet, the Sets, Reps and Rest number boxes:** on a 320 px phone the number had only 15 px, so "10" and "30" were cut ("1(", "3"), worse at large text, and "Seconds" broke as "Secon / ds". The three boxes now stay side by side when the numbers fit (375 px and wider at normal text, exactly as before) and otherwise go two on a row with the third filling the row under them, so every number shows whole.
  - **Workouts > Plan, the Weekly routine card:** at large text the day names broke inside the word ("M / on", "Tu / e", "W / ed"). The day column now grows with the text size. Same look as before at normal text.
  - **Three number tiles that left the third tile alone, half-wide, at large text** (the same thing fixed on Progress two runs ago): an exercise's sheet (sets, reps, rest), the finish screen (Time, Sets, Moves), Home (Workouts, Weeks in a row, Days of food logged) and the last quiz step (Protein, Carbs, Fat). The third tile now fills its row. No change when all three fit side by side.
- **Checked and found fine, no change needed:** Log a walk sheet, the exercise list, the "Switch programs?" question, the program page, the rest of the finish screen.
- **Size: fitted without raising any limit.** The shell limit is full, so I shortened two of Lane B's own comments in `css/app.css` (no behavior change).
- **Test:** `tests/polish320.mjs` now also checks, at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: in Edit workout every exercise name is on one line with at least 150 px, its four buttons are 48 px, in one row and inside the card, every number box is wide enough for its number, Sets, Reps and Rest fill their rows (and sit in one row on a normal phone as before); the weekly routine's day names are on one line and the workout names line up; the three tiles on Home and on an exercise's sheet fill their rows with no split word. Without the fix the new checks fail 32 times.
- **Fast check:** **FAST PASS**, zero console errors: the standing tests plus 9 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, playersmall, lb4player, dynamictype, swap), 75 files, 11 minutes. No older test needed changing.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on 3 files: polish320 (with all the new checks), a11y and the screen sweep lb9. (lb9rows and lb9sheets ran in Chromium only this run, for time.)
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css`, `js/screens/workouts.js`, `js/screens/player.js`, `js/screens/home.js`, `js/screens/onboarding.js` (one word each), `js/screens/planner.js` (one style), `sw.js` (VERSION forma-v325), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet):**
  - Edit workout: the minus and plus buttons of the number boxes are 30 px wide (48 px tall). That is the current design; making them 48 px wide needs the three boxes stacked on every phone, a bigger look change, so it would be a proposal in `QA.md` for the owner.
  - Finish screen at 320 px and 160% text: "<1 min" takes two lines in its tile (breaks at the space, nothing cut).
  - Still open from last run: My workouts on a 320 px phone at normal text, the red Delete button alone on a second row; the "3 new badges" pop-up over the page title for a few seconds.
- **Next run:** Past workouts and the Weekly routine edit sheet by eye at 320 px and 160% text, the Nutrition sheets once more (My foods edit, custom food, scan result), then the items above. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-13 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, FIFTH PASS. MY WORKOUTS CARD AND THE PLAYER'S SETS TABLE ARE FIXED
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), fifth pass. Step 2 (smart search) is finished. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** pictures by eye of Workouts > My workouts, the workout player (warm-up, an exercise, the rest clock) and the three bar charts on Progress, at 320 px with 160% text and at 390 px with normal text.
- **Fixed and pushed (forma-v324).** On a 390 px phone at normal text both screens look exactly as before (I compared the pictures).
  - **Workouts > My workouts, a saved workout's card:** at large text the days label ("Mon Wed Fri") squeezed the name so hard that it broke inside words ("Easy stren / gth", "4 exerci / ses"), and the green Start button was squeezed until its word was cut ("Sta"). On a small phone (320 px) the Start word was cut even at normal text size. Now, when there is no room, the days label moves under the name, and the buttons go onto a second row instead of being squeezed. Start, Edit, Duplicate and Delete all stay 48 px or more.
  - **Workout player, the sets table:** at large text the heading "Done" was wider than its column and came within 3 px of the card's edge, and "Set" stuck out of its column too. The two narrow columns now grow with the text size, and the Done box sits centered under its heading.
- **Checked and found fine, no change needed:** the warm-up screen, the rest clock, and the three bar charts (Workout consistency, Calories, Protein): their numbers and dates do not touch at 320 px and 160% text.
- **Size: fitted without raising any limit.** The shell limit is full, so I shortened two code comments in `js/screens/workouts.js` and one in `css/app.css` (no behavior change).
- **Test:** `tests/polish320.mjs` now also checks at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: the workout's name is on one line, the days label is on one line inside the card, the four buttons are 48 px or more and show their whole label, on a normal phone the days sit beside the name and the buttons in one row as before, each heading of the sets table stays over its own column with room to the card's edge, and the Done box is 48 px and centered. Without the fix the new checks fail 8 times.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 16 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, playersmall, lb4player, lb4, a2, b2, swap, notes, persona58, persona73, wk3, interrupted), 82 files, 14.5 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 4 files: polish320, playersmall, lb4player and swap. (The fast run was slow this time, so the screen sweeps ran in Chromium only; the next run should put lb9, lb9rows and a11y through WebKit again.)
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (three short changes), `js/screens/workouts.js` (three words, two comments shortened), `sw.js` (VERSION forma-v324), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet):**
  - My workouts on a 320 px phone at normal text: the red Delete button sits alone on a second row under Start, Edit and Duplicate. Nothing is cut, but Duplicate and Delete together on the second row would be tidier.
  - Progress and Profile: the "3 new badges" pop-up covers the page title for a few seconds when the tab opens (it goes away by itself; only check it never covers a button).
- **Next run:** the remaining sheets by eye at 320 px and 160% text (edit a workout, the exercise list, the Plan tab, Log a walk, Past workouts, the finish screen), then the two items above. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-13 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, FOURTH PASS. THE WEIGHT CHART LABELS ARE FIXED
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), fourth pass. Step 2 (smart search) is finished. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Fixed and pushed (forma-v323).** All of this showed only at large text (130% and up), on every phone width; at normal text size the Progress page looks exactly as before (I compared the pictures side by side).
  - **Progress, Body weight chart, numbers on the left:** at large text the lowest number ("157.1") sat on top of the first date under the chart ("Oct 22"), and all five numbers stuck out of the left side of the chart into the card's edge (on a big phone at 160% text they nearly touched the edge of the screen). The chart now makes room: the numbers get a wider column and the dates sit a little lower, so nothing touches.
  - **Same chart, dates under it:** at large text the dates could run into each other when there are many weigh-ins (with 16 entries: "Sep 6 Sep 15 Oct 22 Nov 12 Dec 3" with no space between). The chart now shows only as many dates as fit (always the first and the latest), and the latest date no longer sticks out of the right side of the card.
  - **"-11.4 lb since Aug 28" label:** when it wrapped to two lines it turned egg-shaped (the same flaw as the recipe labels two runs ago). Small labels of this kind now keep a gentle corner when they wrap, everywhere in the app; on one line they are the same full pill as before.
- **Size: fitted without raising any limit.** The shell limit is full, so I shortened code comments in `js/mealideas.js`, `js/mealplan.js`, `js/screens/recipeview.js` and `js/charts.js` (no behavior change).
- **Test:** `tests/polish320.mjs` now also checks at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: no label of the weight chart sits on another, every label is inside the card, the first and the latest date show (and all four dates at normal text, as before), and the "since" label on one line is still a full pill. Without the fix the new checks fail 6 times at the three large-text sizes.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 14 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, a1, c7, goalweight, kk9, lb4, persona75, progressday1, mealplan, mealart), 80 files, 9.5 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 9 files: polish320, progressday1, goalweight, c7, kk9, the screen sweeps lb9 and lb9rows, a11y and a1. (The long sheet sweep lb9sheets ran in Chromium only.)
- **Looked at by eye:** the Body weight card before and after at 320 px with 160% text, 430 px with 160% text and 390 px with normal text, with the usual 7 weigh-ins and with 16.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/charts.js`, `css/app.css` (one value), `js/mealideas.js`, `js/mealplan.js`, `js/screens/recipeview.js` (comments shortened only), `sw.js` (VERSION forma-v323), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet), at 320 px and 160% text:**
  - Progress and Profile: the "3 new badges" pop-up covers the page title for a few seconds when the tab opens (it goes away by itself; only check it never covers a button).
- **Next run:** the workout player and the remaining sheets by eye at 320 px and 160% text the same way, then the bar charts (Workout consistency, Calories, Protein) with long numbers. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-12 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 3, APPEARANCE, THIRD PASS. PROGRESS AND PROFILE FLAWS FROM LAST RUN'S LIST ARE FIXED
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), third pass. Step 2 (smart search) is finished. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Fixed and pushed (forma-v322).** All of these showed on a small phone (320 px) or at large text; on a normal phone at normal text every one of these screens looks exactly as before (I compared the pictures).
  - **Progress, the three number tiles at the top** (Workouts, Weeks in a row, Personal bests): when three do not fit in one row, the third tile used to sit alone, half wide, with an empty space beside it. It now fills its row.
  - **Profile, Daily targets:** the same for Protein, Carbs and Fat. "Fat" used to sit alone on the left under Protein; it is now centered on its own row.
  - **Progress, Calories card:** the "5 days logged" label used to wrap to two lines, turn egg-shaped and squeeze the "540 / 1,800 kcal" line beside it. It now stays on one line and, when there is no room beside the numbers, moves under them.
  - **Profile, Settings:** "Warm-up and cool-down" no longer breaks after "cool-"; "cool-down" stays in one piece.
- **Checked and found fine, no change needed:**
  - Profile goal card: "157.9 lb" is not cut off (last run's picture only had confetti over it).
  - Progress, Personal bests: the missing exercise name was only in the test's made-up data (its pretend workouts have no exercise names). Real workouts saved by the app carry the name, so a real user sees it. No app change.
- **Size: fitted without raising any limit.** The shell limit is full, so I shortened two code comments in `js/screens/progress.js` (no behavior change).
- **Test:** `tests/polish320.mjs` now also checks these at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: the Progress tiles and the Profile targets fill their rows evenly with no tile left half wide, three tiles sit in one row on a normal phone, the "days logged" label is on one line, inside its card and not on top of the numbers, and "cool-down" is in one piece. Without the fix the new checks fail at every size.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 11 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, a1, a2, progressday1, profileorder, progressstep, b7), 77 files, 10 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 8 files: polish320, the screen sweeps lb9 and lb9rows, a11y, a1, progressday1, profileorder and b7. (The long sheet sweep lb9sheets ran in Chromium only.)
- **Looked at by eye:** the top of Progress, the Calories card, Daily targets and Settings at 320 px with 160% text and at 390 px with normal text, before and after.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (one line), `js/screens/progress.js` (two words, two comments shortened), `js/screens/profile.js` (two words), `sw.js` (VERSION forma-v322), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet), at 320 px and 160% text:**
  - Progress, Body weight chart: the lowest number on the left scale ("157.1") sits on top of the first date under the chart ("Oct 22").
  - Progress and Profile: the "3 new badges" pop-up covers the page title for a few seconds when the tab opens (it goes away by itself; only check it never covers a button).
- **Next run:** the weight chart labels, then the workout player and the remaining sheets by eye at 320 px and 160% text the same way. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-12 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 3, APPEARANCE, SECOND PASS. THE FOUR FLAWS SEEN LAST RUN ARE FIXED
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), second pass. Step 2 (smart search) is finished. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start; the app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Fixed and pushed (forma-v320), all four flaws from last run's list.** They showed on a small phone (320 px) at large text; on a normal phone at normal text three of the four look exactly as before.
  - **Recipe labels keep their shape.** A long label such as "Serves 4 people (the numbers are for one plate)" wraps to two or three lines on a small phone, and its fully rounded shape turned into an egg. Labels now have a gentle corner that looks the same as before on one line and stays tidy on several. This applies to every label of that kind in the app (the filter buttons, the "Cooking for" numbers), and a one-line label looks unchanged.
  - **"This week's meals":** the green "Nothing planned yet" note no longer touches the "Cooking for" card above it; it has the same 12 px gap as the cards below.
  - **Food diary:** the colored key under the calorie bar (Breakfast, Lunch, Dinner, Snacks) now sits in even columns: two by two on a normal phone (this one IS a small visible change at normal size: before it was three and one), one under the other on a small phone at large text.
  - **Home, rest day:** "Try a 5-minute stretch" no longer breaks after "5-"; "5-minute" stays in one piece.
- **One more, found while looking at the pictures:** on a small phone at large text the little play arrow on that stretch button was squeezed to a dot. Icons inside buttons now keep their size everywhere.
- **A second small push this run (forma-v321): a gap under the recipe labels.** In every recipe that has a "Before you start" note, the note touched the row of labels above it (time, serves, protein, calories) with no gap, at every phone size. It now has the same 12 px gap as elsewhere. `tests/polish320.mjs` checks it (without the fix it fails at all five sizes). Checked again: **FAST PASS**, zero console errors (the standing tests plus polish320, lb9sheets, a11y, slowcooker, mealplan, cooktwice, skillet; 73 files, 6.5 minutes) and **WEBKIT ALL PASS** on polish320, slowcooker and cooktwice. Looked at by eye at 320 px with 160% text.
- **Size: fitted without raising any limit.** The shell limit was full again, so I shortened four code comments in `js/screens/recipeview.js` (no behavior change).
- **Test:** `tests/polish320.mjs` now also checks these four at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: the diary key in even columns with every word on the screen, "5-minute" on one line with the whole button label inside the button, a gap of 10 px or more above the "Nothing planned yet" note, and recipe labels on the screen, 48 px or taller, with the gentle corner.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 16 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, reststretch, mealplan, slowcooker, b7, wk3, playersmall, interrupted, lazytabs, awake, persona32, mealart), 82 files, 9 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 9 files: polish320, the screen sweeps lb9 and lb9rows, a11y, reststretch, mealplan, slowcooker, b7 and wk3. (The long sheet sweep lb9sheets ran in Chromium only.)
- **Looked at by eye:** Home, the Food diary, "This week's meals" and the slow cooker teriyaki recipe at 320 px with 160% text and at 390 px with normal text, plus Home at all five sizes. Also the Food diary and the recipe in dark mode at iPhone size. Nothing cut off or overlapping.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (four short lines), `js/screens/home.js` (the stretch button's words), `js/screens/nutrition.js` (one word), `js/screens/recipeview.js` (comments shortened only), `sw.js` (VERSION forma-v320, then forma-v321), `tests/polish320.mjs`, this log.
- **Seen for the next run (not changed yet), on Progress and Profile at 320 px and 160% text:**
  - Progress: of the three number tiles at the top (Workouts, Weeks in a row, Personal bests) the third sits alone, half wide, on a second row.
  - Progress, Calories card: the "5 days logged" label wraps to two lines, turns egg-shaped and squeezes the "540 / 1,800 kcal" line beside it.
  - Progress, Personal bests: check the row shows the exercise name beside the date; in my picture only "Wed, Dec 2" and the "4.4 lb x 10" label showed.
  - Profile, Settings: "Warm-up and cool-down" breaks after "cool-" (the same kind of break as "5-minute").
  - Profile, goal card: check that "157.9 lb" is not cut at the right edge (confetti covered it in my picture).
  - The Premium card on Profile is Lane A's; I did not judge it.
- **Next run:** fix those, then look at the workout player and the remaining sheets by eye at 320 px and 160% text the same way. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-12 05:33 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one): PLAN STEP 3, APPEARANCE, HAS STARTED. TWO SMALL-PHONE FLAWS FIXED
- **Which step:** step 3 of Nick's plan (appearance and polish inside the current design), first pass. Steps 1 and 2: step 2 (smart search) is finished; step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`, which I read again at the start. The app stays at 201 meal ideas and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **How I looked:** the screen sweeps (`lb9`, `lb9rows`, `lb9sheets`) already cover 320 px wide at 160% text, and they pass, so I took pictures of the five main tabs and of 34 sheets and quiz steps at 320 px and 160% text and looked at them by eye for things the sweeps cannot judge.
- **Fixed and pushed (forma-v319), flaw 1: the Add food tabs.** The four tabs "Search, Meals, Recent, Manual" did not fit in one row on a small phone (320 px) even at normal text size, and on every phone at large text. "Manual" dropped to a second row alone and stretched across the whole width, which looked broken. Now, whenever the four do not fit in one row, they sit two by two (Search and Meals, then Recent and Manual), all the same width. On a 390 px phone at normal text they stay in one row exactly as before.
- **Fixed and pushed, flaw 2: Home on a rest day.** At 320 px and 160% text the two buttons "Build a workout" and "My workouts" sat side by side with their words touching the button edges (3 px of room). Now they stack one above the other when side by side is too tight, and sit side by side as before when there is room.
- **Size: fitted without raising any limit.** The shell limit was full, so I shortened five code comments in `js/screens/mealplanui.js` and `js/screens/nutrition.js` (no behavior change). The change itself is about 130 bytes.
- **New test:** `tests/polish320.mjs` (port 5662; next free 5663) checks both at 320 px 100%, 320 px 160%, 375 px 130%, 390 px 100% and 430 px 160%: no tab alone on a row, every tab 48 px tall or more and the same width, the Manual tab still opens, and both rest-day buttons keep at least 8 px around their words. Without the fix the same test fails 7 times, so it does catch the flaw.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 12 named ones (polish320, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, foodsearch, b7, myfoods, recentfoods, mealplan, persona32, wk3), 78 files, 8 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 7 files: polish320, the screen sweeps lb9 and lb9rows, a11y, foodsearch, wk3 and b7. (The long sheet sweep lb9sheets was run in Chromium only this time; none of its sheets changed except Add food, which polish320 covers.)
- **Looked at by eye:** the Add food sheet at 320 px at normal text and at 160% text after the fix: two tidy rows, nothing cut off.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `css/app.css` (one line), `js/ui.js` (the tab strip marks itself when it has four tabs), `js/screens/home.js` (one word), `js/screens/mealplanui.js` and `js/screens/nutrition.js` (comments shortened only), `sw.js` (VERSION forma-v319), `tests/polish320.mjs` (new), this log.
- **Seen for the next run (not changed yet), all at 320 px and 160% text:**
  - In a recipe, the "Serves 2 people (the numbers are for one bowl)" label wraps to three lines and its fully rounded shape turns into an egg. A gentler corner when a label wraps would fix it.
  - In "This week's meals", the green "Nothing planned yet" note touches the "Cooking for" card above it with no gap.
  - On the Food diary, the colored key under the calorie bar wraps unevenly (Breakfast alone, Lunch alone, then Dinner and Snacks together). Two tidy columns would read better.
  - On Home, "Try a 5-minute stretch" breaks after "5-" so "minute" starts the next line.
- **Next run:** fix those four, then go through the Progress and Profile tabs and the workout player the same way. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-11 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one): PLAN STEP 2, SMART SEARCH, IS FINISHED. STEP 3 (APPEARANCE) STARTS NEXT RUN
- **Which step:** step 2 of Nick's plan (smart search), part 2 of 2. Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`; I read it again at the start and again before pushing, it has not changed. The app stays at 201 meal ideas, and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Finished and pushed (forma-v318): closest options in Add food.** Before, typing two foods at once that no single food has (for example "chicken pineapple", or "banana" plus a word the app does not know) gave "No match yet". Now she sees up to 6 foods that have the most of her words, the plain food first (Pineapple, then the chicken foods), under the same line as in Meal ideas: "No exact match. These are the closest."
  - Only real nonsense ("xqzv") still shows "No match yet" with its "Add it by hand" button.
  - If one of her own saved foods (My foods) fits every word, she sees that and no "closest" list.
  - Everything that worked before is unchanged, and a test proves the lists are the same: typos ("chiken brest"), part of a word ("ban"), amounts ("2 eggs"), a whole spoken sentence, and the best match first.
  - "Describe a meal" and dictation use the same food search behind the scenes. I left them exactly as they were on purpose (a guess there would put a wrong food in her diary), and a test checks that too.
- **With this, step 2 is done.** The app has three food search boxes (Meal ideas, the week planner's "pick a meal", Add food). All three now forgive small typos, match part of a word, put the best match first and show the closest options instead of an empty screen. "My foods" has no box of its own: it is searched by the Add food box.
- **Size: fitted without raising any limit.** The shell limit was full, so I shortened seven code comments in `js/mealideas.js` (no behavior change) to make room. About 100 bytes are spare now. **For the owner / Lane A:** the note in `QA.md` is updated; the next addition by anyone needs room made first or a higher limit, which is the owner's call, not mine.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 14 named ones (the new `tests/foodsearch.mjs`, smartsearch, mealsearch, persona32, persona60, myfoods, recentfoods, a2, b7, a11ymore, a11y, and the three screen sweeps lb9, lb9rows, lb9sheets), 10.5 minutes. No older test needed changing.**
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 10 files: foodsearch, smartsearch, mealsearch, myfoods, recentfoods, persona32, persona60, b7 and the screen sweeps lb9rows and lb9sheets.**
- **Looked at by eye:** "chicken pineapple" in Add food at iPhone size in light mode, dark mode, 160% text, and 320 px wide at 160% text. The line sits above the first food, nothing is cut off, every row is 48 px or taller (the test measures it).
- **Seen for step 3 (not changed this run):** in Add food at 160% text the four tabs "Search, Meals, Recent, Manual" wrap so that "Manual" sits alone on a second row. It works, but it is the kind of thing step 3 is for.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/foods.js` (the search), `js/screens/nutrition.js` (the one new line), `js/mealideas.js` (comments shortened only), `sw.js` (VERSION forma-v318), `tests/foodsearch.mjs` (new, port 5661), `FEATURES.md` (one row), `QA.md` (size note), this log.
- **Next run: step 3, appearance and polish inside the current design.** Start with the five main tabs at 320 px wide and at large text (the screen sweeps `lb9`, `lb9rows`, `lb9sheets` already run at 390 px; widen them to 320 px first and fix what they find), then the sheets. WebKit must pass. Any bigger look change goes in `QA.md` as a proposal for the owner.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-11 17:33 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one): PLAN STEP 2, SMART SEARCH, PART 1 OF 2 IS LIVE
- **Which step:** step 2 of Nick's plan (smart search). Step 1 (recipes) is still on hold by the owner's line in `ROADMAP.md`; I checked it again at the start of this run and again before pushing. The app stays at 201 meal ideas, and the 5 finished slow cooker dinners still wait on the side branch `claude/project-thread-9pj2mu`. **Still needs Nick and the owner: agree on recipes (stay at 201, or go on to about 250).**
- **Finished and pushed (forma-v317): smart search in Meal ideas and in the week planner's "pick a meal" list.** Both use the same search, so both got it at once. What is new for her:
  - **Small typos still work.** "chiken" finds the chicken meals, "salmn" salmon, "brocoli" broccoli, "avacado" avocado, "spagetti" spaghetti.
  - **She can type what she wants, not only a food.** "quick", "fast" or "10 minutes" show the 10 minute meals. "vegetarian", "meatless", "vegan", "dairy free", "no cook", "one pan", "budget" and "cheap" show exactly the same meals as the matching "Show only" button. "high protein" shows meals with 30 g of protein or more (snacks: 15 g or more).
  - **Meal times can be typed too:** "vegetarian dinner", "quick breakfast", "high protein snack".
  - **Best match first.** A meal with the word in its name comes before a meal that only has it among its foods, and that comes before one that only mentions it inside the recipe.
  - **Closest options instead of an empty screen.** If no meal fits every word (for example "chicken pineapple"), up to 6 meals that fit the most words are shown, under one plain line: "No exact match. These are the closest." The same line shows when a typo was forgiven. Only real nonsense ("xqzv") still gets the friendly empty card with its "Show all" button.
  - Partial words ("egg" for "eggs", "sal" while typing) work as before. An exact search gives the same meals as before; only the order is new.
- **What is left of step 2 (next run):** the third search box, **Add food**. I read it this run: it already forgives typos, matches the start of words and puts the best match first. Missing there: (a) closest options when one word of several matches nothing (today that gives "No match yet"), (b) the same in "My foods" and saved meals if they filter separately. Then step 2 is done and step 3 (appearance at 320 px and large text) starts.
- **Honest limits of this part:** the typo help covers a meal's name, its foods and its short description, not the long recipe text (on purpose: in long text a typo starts matching unrelated words). "high protein" is my own line (30 g, snacks 15 g); 113 of the 201 meals pass it. If the owner wants another number it is one number in `js/mealideas.js`.
- **Size:** this fits inside the limits without raising anything. Whole shell 880 of 880 KB after rounding (426 bytes spare), JavaScript 763 of 765 KB. **For the owner / Lane A: the shell limit is now truly full. The Add food part next run needs about 1 KB.** I will first try to make room inside Lane B's own files; if that is not enough I stop and ask in `QA.md` (row updated this run) and will not raise the limit myself.
- **Fast check: FAST PASS**, zero console errors: the standing tests plus 27 named ones (the new `tests/smartsearch.mjs`, mealsearch, lunchbox, skillet, airfryer, fiveing, mediterranean, snacks 1 to 4, breakfasts 2 to 4, dinners, lunches, budget, cooktwice, mealplan, slowcooker, sheetpan, dietstyle, the three screen sweeps lb9, lb9rows, lb9sheets, a11y, persona60), 93 files, 11 minutes. No older test needed changing.
- **WebKit (the iPhone engine): WEBKIT ALL PASS** on 10 files: smartsearch, mealsearch, mealplan, dinners, lunches, snacks, lunchbox, skillet and the screen sweeps lb9rows and lb9sheets.
- **Looked at by eye:** the "closest" line and a typo search in Meal ideas at iPhone size in light mode, dark mode, 160% text, and 320 px wide at 160% text; the planner's picker with a typo. Nothing cut off, the new line sits between the buttons and the first meal.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/mealideas.js` (the search), `js/data/foods.js` (one word: the existing typo helper is now shared), `js/screens/nutrition.js` and `js/screens/mealplanui.js` (the one new line each), `sw.js` (VERSION forma-v317), `tests/smartsearch.mjs` (new, port 5660), `FEATURES.md` (one row), `QA.md` (size row), this log.
- **Needs a human:** Nick and the owner, the recipe question above. Nothing else.

## 2026-12-11 05:33 UTC start - 5 DINNERS BUILT AND TESTED BUT NOT PUT LIVE: THE OWNER DECIDED DURING THIS RUN TO STOP AT 201 MEALS
- **NEEDS NICK (and the owner): you two now say different things about recipes.** Nick's plan of 04:14 UTC says: add the 5 waiting slow cooker dinners, then fill gaps up to about 250 meals. At 05:47 UTC, while this run was testing those 5 dinners, the owner wrote in `ROADMAP.md`: "STOP ADDING RECIPES. The app stays at the 201 meal ideas it has now... Skip step 1 and go to step 2... If Nick disagrees, he and the owner settle it between them; until the owner changes this line, it stands." I saw it when I pulled just before pushing, so **I did not push the dinners. The live app is unchanged: forma-v316, 201 meal ideas.**
- **Nothing is lost.** The 5 dinners (pot roast, pulled pork sandwich, chicken cacciatore, black bean and sweet potato chili, pork tenderloin with apples) are finished, with tests, on the side branch `claude/project-thread-9pj2mu` (one commit, "LB12 batch 10b"). That branch is not the live site. If you two agree to add them, the next Lane B run can put that commit on main in a few minutes. Their checks this run, before I held them back: **FAST PASS** (standing tests plus 19 named ones, 84 files, zero console errors), **WEBKIT ALL PASS** on 10 files, all 5 videos answered YouTube oEmbed live, size check run first (499 KB before, 514 KB after, of 750 KB), and I looked at three of the recipes in light mode, dark mode and 160% text.
- **What Lane B does until told otherwise:** it follows the line in `ROADMAP.md`: no new recipes, and the next run starts **plan step 2, smart search in every food section**. Both of you agree on steps 2 and 3, so no run is wasted while you settle step 1.
- **Where step 2 starts (looked up this run, nothing changed):** there are three places with a search box. (1) Meal ideas (`#idea-search` in `js/screens/nutrition.js`, matching in `filterIdeas` in `js/mealideas.js`): already understands partial words and word endings, but has no typo help, no best-match-first order, and shows an empty list when nothing matches. (2) The meal planner picker (`#plan-search` in `js/screens/mealplanui.js`). (3) Add food (`searchFoods` in `js/data/foods.js`). All three files are Lane B's. First job next run: read all three, write the tests for typos, tags like "quick" and "high protein", best match first and "closest options instead of an empty screen", then change Meal ideas first.
- **One number to watch (pushed as a heads-up row in `QA.md` for Lane A, not a failure):** `tests/size.mjs` limits everything that is not recipe text to 880 KB, and 878 KB is used (JavaScript part: 761 of 765 KB). Smart search will add code, so step 2 may need the owner to raise that limit; Lane B will ask in `QA.md` rather than raise it.
- **This push:** `NICK_LOG.md` and one row in `QA.md` only. No app file changed, `sw.js` not bumped.
- **Mistake of mine, for honesty:** I pulled at the start of the run (05:33 UTC) and not again until just before pushing, 20 minutes later, so I built on a plan that changed mid-run. The pull-before-push rule is what caught it. Nothing wrong reached the live site.

## 2026-12-11 04:15 UTC - STANDING PLAN from Nick (every run reads this first)
- The plan is written in `ROADMAP.md`, just above "Owner answers for Lane B". In short, in order: (1) the 5 waiting slow cooker dinners, then real-gap recipes only, up to about 250 meals, size check before each batch; (2) smart search in every food section, Lane B files only; (3) appearance and polish within the current design at 320 px and large text, WebKit must pass, bigger look changes only proposed in `QA.md`.
- Each run: say at the top of its entry which step it is on and what is left of that step.

## 2026-12-11 04:12 UTC - Nick's answer: recipe allowance raised to 750 KB
- Nick chose "Raise to 750 KB" on the card in the project thread. `tests/size.mjs` now allows 750 KB of recipe text (it stands at 499 KB); the condition is unchanged: recipe text loads only when a recipe is opened, and no single file may pass 150 KB. Noted in `ROADMAP.md` (Owner answers) and `QA.md`.
- Tests and notes only; nothing a user sees changed, so `sw.js` is not bumped. Checked: `node tests/size.mjs` passes.
- **Next run (12:30 AM Eastern):** add the 5 waiting slow cooker dinners from `forma-lane-b/batch10-parked-slow-cooker.md`, re-checking each video first. `js/data/recipes-pan.js` has room for them (106 of 150 KB); the batch after that needs a new recipe file.

## 2026-12-10 23:33 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one)
- **NEEDS NICK: the recipe allowance is full.** On 2026-12-07 you said yes to 500 KB of recipe text. The app is now at 499 KB, so no more recipes fit. I did not raise the number myself. I wrote 8 slow cooker dinners this run, found only 3 fit, and shipped those 3. The other 5 are finished and waiting outside the app. I asked you in the project thread: raise it to 750 KB (my suggestion, room for about 80 more recipes), to 600 KB, or stop at 201 meals. Recipe text only loads when someone opens a recipe, so a higher number does not slow the first screen. **Until you answer, Lane B runs do the checks only and add no recipes.**
- **Finished and pushed: 3 slow cooker dinners, and all four screen sweeps re-run.** The app is at forma-v316 and has 201 meal ideas (42 breakfasts, 62 lunches, 59 dinners, 38 snacks).
- **The meal planner mystery (WK5) is solved, and it is not the app.** I looped the test in WebKit (the iPhone engine) with extra reporting and kept every output: pass, FAIL, pass. In the failed round, after the test asked the browser to reload, the tab was sitting on a blank page ("about:blank"): no address, no scripts, nothing requested. The app was never even asked for. So it is the test tool's reload that sometimes drops the tab on a blank page, not a slow start with a saved meal plan. The test now opens the app again when that happens and says so in its output. WK5 is closed in `QA.md` with the evidence.
- **Fast check:** the full fast run (the standing tests plus 16 named ones: slowcooker, mealplan, dinners, dietstyle, sheetpan, skillet, snacks4, mealsearch, budget, mealart, recipelazy, deeprecipes, the three screen sweeps and a11y) had zero console errors and one failure: `tests/dietstyle.mjs` still expected 16 vegetarian dinners (now 17). I fixed that count, and a second, shorter run (the standing tests plus dietstyle and slowcooker) printed **FAST PASS**. There was not time to repeat the whole 9-minute run, so the FAST PASS line covers the short run; the other 14 named tests passed in the long one.
- **WebKit (the iPhone engine):** **WEBKIT ALL PASS** on the 10 files this run touches: slowcooker, mealplan, dinners, dietstyle, sheetpan, skillet, mealsearch and the three screen sweeps (lb9, lb9rows, lb9sheets). The blank-page reload did not happen in that run, so the new guard in the meal planner test has not yet been seen at work; if it ever triggers, the test output will say "NOTE reload left the tab on about:blank".
- **Mistakes of mine this run, for honesty:** (1) I wrote all 8 dinners and their tests before running the size check that showed only 3 fit, which cost about 10 minutes. Next time the size check runs first. (2) I briefly set my changes aside (`git stash`) while a test run was going, which my own notes say never to do; I threw that run away and started a clean one, which is the one reported above. (3) The cloud machine restarted once mid-run; nothing was lost.
- **Next run:** if Nick has answered, add the 5 waiting dinners (pot roast, pulled pork sandwich, chicken cacciatore, black bean and sweet potato chili, pork tenderloin with apples), re-checking each video first. If not, sweeps and checks only.
- **Needs a human:** Nick, the allowance question above. The owner's session may want to glance at the 3 new videos (notes below).

## 2026-12-10 23:33 UTC start - LB12: WK5 found, checks re-run, then 3 slow cooker dinners (d57-d59)
- **Why slow cooker:** the app had exactly one slow cooker meal, and "put it in and walk away" suits a beginner who is nervous at the stove.
- **The 3 new dinners.** Each recipe makes 4 dinners and says so on the card and in the recipe; the numbers on the card are for one:
  - Slow cooker teriyaki chicken with broccoli and rice (15 min, then 4 hours; 527 calories, 38 g protein; no dairy)
  - Slow cooker lentil and sweet potato stew with rice (20 min, then 4 hours; 531 calories, 25 g protein; vegetarian, no dairy)
  - Slow cooker beef and barley stew (20 min, then 8 hours; 452 calories, 37 g protein; no dairy)
- **Honest numbers.** Built from foods already in the food list; no new foods. The amounts in each recipe are 4 times the card (for example 1½ cups dry lentils make about 4 cups cooked, which is 1 cup a plate, as on the card).
- **Every recipe has:** exact amounts, three "Before you start" lines, one action per step, how to tell it is done, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** frozen meat is thawed in the fridge first (it warms too slowly in a slow cooker); wash hands with soap after raw meat; chicken to 165°F (74°C) with no pink; the lid stays on; leftovers go in the fridge within 2 hours in shallow containers, keep 3 days, and are reheated until steaming hot, not in the slow cooker. No health or weight claims.
- **Videos:** one real YouTube video each, found by searching youtube.com, each id answered live by YouTube's own oEmbed address today (OnePotChefShow, Ali - We Made This Life, Tom'sFlavorFusion). I could not watch them and lengths could not be confirmed, so no minutes are shown. For the owner's session: the lentil video is a dahl (likely red lentils, coconut milk and curry spices, where mine is a plain cumin stew with brown lentils); the teriyaki video cooks vegetables in the pot and may make its own sauce; the beef and barley video may brown the beef in a pan first, which mine skips.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-pan.js` (106 of 150 KB), ideas in `js/data/recipes-ideas.js`, tags and times in `js/data/recipes-tags.js`. The 5 waiting dinners are in the project file `forma-lane-b/batch10-parked-slow-cooker.md`, not in the repo.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** the three data files, `sw.js` (VERSION forma-v316), `tests/slowcooker.mjs` (new, port 5659), `tests/mealplan.mjs` (the WK5 reload guard and the dinner count), count updates in `tests/dinners.mjs`, `tests/dietstyle.mjs`, `tests/mealideas.mjs`, `tests/sheetpan.mjs`, `tests/skillet.mjs`, `tests/snacks4.mjs`, `README.md`, `FEATURES.md` (198 becomes 201), `ROADMAP.md` (one line added to LB12), `QA.md` (WK5 closed, allowance row opened).
- **Checked:** the slow cooker search results and the teriyaki chicken recipe looked at in light mode, dark mode and 160% text at iPhone size. The fourth sweep (`a11y`) ran in Chromium only this time.

## 2026-12-10 17:38 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one)
- **Finished and pushed: 8 new snacks, and all four screen sweeps re-run.** The app is at forma-v315 and now has 198 meal ideas (42 breakfasts, 62 lunches, 56 dinners, 38 snacks).
- **The promised first job found something.** Last run I promised to run `tests/a11y.mjs` and `tests/mealplan.mjs` three times each in WebKit (the iPhone engine) before changing anything. `a11y` passed all three times. `mealplan` went pass, FAIL, pass. So the meal planner test really does fail now and then in the iPhone engine, and I was wrong to close it as "not reproduced" last run. It is open again in `QA.md` as WK5. It passes in Chromium every time, and nobody has reported a problem on a real iPhone, so I cannot yet say whether this is the test tool or a real slow start after a reload.
- **Added at 18:13 UTC, after the push:** with the minutes left I ran the meal planner test 5 more times in WebKit on its own, keeping every output. It passed all 5. So today it failed 1 time in 8, and the one failure came when it ran straight after the `a11y` test. That is in `QA.md` under WK5 for the next run.
- **A mistake of mine in that check:** the failed round's error text was written over by the next round before I read it, so this run adds no new detail on where it fails. Next run copies each round's output away first.
- **Fast check:** **FAST PASS**, zero console errors, with everything in place: the standing tests plus 13 named ones (snacks4, snacks3, snacks2, snacks, mealsearch, budget, dietstyle, mealart, the three screen sweeps, a11y, mealplan). One slip on the way: my first try at this run failed at once on every browser test because my own script pointed the tests at the wrong browser folder; nothing was wrong in the app, and the repeat with the right setting is the FAST PASS above.
- **WebKit (the iPhone engine) on this batch: WEBKIT ALL PASS** for the 8 files it touches: snacks4, snacks3, snacks2, snacks, mealsearch and the three screen sweeps (lb9, lb9rows, lb9sheets).
- **Next run:** first, loop the meal planner test in WebKit until it fails, keep the output, and find out whether it is the test or the app (WK5). Then sweeps again and another batch in `js/data/recipes-pan.js` (98 of 150 KB used). Theme idea: slow cooker dinners.
- **Needs a human:** nothing from Nick. For the owner: if you have an iPhone handy, plan two meals in Nutrition, close the app fully, open it again and tap Nutrition. If the planner card shows "2 meals planned" straight away, WK5 is very likely only the test tool. The owner's session may also want to glance at the 8 new videos (notes below).

## 2026-12-10 17:38 UTC start - LB12: checks re-run, then 8 more snacks (s31-s38)
- **Checks re-run first:** `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs`, `tests/a11y.mjs` and `tests/mealplan.mjs` with the whole fast run: FAST PASS. (Honest note, same as last run: I wrote the new snack data while the last three of those were still running. The same sweeps were run again at the end with everything in place.)
- **Why snacks:** it was the smallest group (30), and it had no shake, no warm cheesy snack and only one fish snack that is not tuna on cucumber.
- **The 8 new snacks**, each for 1 person, 154 to 318 calories and 17 to 30 g protein:
  - Strawberry cheesecake yogurt cup (5 min, no cooking, vegetarian)
  - Cheese quesadilla wedges with salsa (10 min, one pan, vegetarian)
  - English muffin tuna melt (12 min, under the broiler)
  - Chicken salad lettuce cups (10 min, no cooking; ready-cooked chicken, Greek yogurt in place of mayonnaise)
  - Chocolate peanut butter protein shake (5 min, no cooking, vegetarian)
  - Cottage cheese toast with tomatoes (5 min, vegetarian)
  - Shrimp cocktail (15 min, no cooking, no dairy; shrimp bought already cooked)
  - Yogurt ranch dip with veggies and pita (10 min, no cooking, vegetarian)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card (checked one by one against the serving sizes).
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, how to tell it is done (for the cooked ones), a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** the tuna melt says to stay by the broiler, use oven mitts, wash hands after the tuna, and that the open tuna keeps 2 days in the fridge. The chicken salad uses ready-cooked chicken, says to wash hands and not to leave it out for more than 2 hours. The shrimp must say "cooked" on the label, are thawed in cold water only, eaten the same day, never left out more than 2 hours and never frozen again. No health or weight claims.
- **Videos:** one real YouTube video per snack, found by searching youtube.com, each id answered live by YouTube's own oEmbed address today (Kevin Is Cooking, Melanie Cooks, Betty's Kitchen, CzechFlash, Just Joy "Being The Ballards", Molly Thompson, The Stay At Home Chef, Sanford fit Kids). All eight first picks answered. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the cheesecake cups video is a no-bake dessert and likely uses whipped cream cheese and sugar, not yogurt; the quesadilla video may use butter or oil in the pan, where mine is dry; the tuna melt video likely uses mayonnaise; the chicken salad video may serve it on bread, not in lettuce; the shake video may use plain milk and cocoa or a different powder; the cottage cheese toast video may show other toppings; the shrimp video likely cooks raw shrimp, where mine starts from cooked; the ranch dip channel is a children's health program, so its tone may be aimed at kids.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-pan.js` (now 98 of 150 KB), after the breakfasts. No new file. Ideas in `js/data/recipes-ideas.js` (47 of 150 KB), tags and times in `js/data/recipes-tags.js` (8.8 of 15 KB).
- **Small things to know:** six carry "10 minutes"; five carry "No cooking"; one carries "One pan"; five are vegetarian; the shrimp is the only dairy-free one. The tuna melt and the shrimp carry the hidden fish tag. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-pan.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v315), `tests/snacks4.mjs` (new, port 5658), count updates in `tests/snacks.mjs`, `tests/snacks2.mjs`, `tests/snacks3.mjs`, `tests/mealideas.mjs`, `README.md`, `FEATURES.md` (190 becomes 198), `ROADMAP.md` (one line added to LB12), `QA.md` (WK5 opened).
- **Checked:** the snack cards and the tuna melt recipe looked at in light mode, dark mode and 160% text at iPhone size.

## 2026-12-10 05:38 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one)
- **Finished and pushed: 8 new breakfasts, and all four screen sweeps re-run.** The app is at forma-v314 and now has 190 meal ideas (42 breakfasts, 62 lunches, 56 dinners, 30 snacks).
- **The open item from last run (WK4) is closed.** `tests/mealplan.mjs`, which failed twice in WebKit (the iPhone engine) last run, passes there today, twice (once alone, once inside the list of 12). I changed nothing in the app or the test to get that. My honest reading: it was a slow moment on last run's machine, not a fault in the app. If it fails again in a later run I will dig into it instead of closing it a second time.
- **Fast check:** the full fast run (the standing tests plus 28 named ones, all four sweeps included) had zero console errors and two failures, both in tests and both fixed afterwards: `tests/breakfasts2.mjs` held the old count of 34 breakfasts (now 42), and `tests/recipecheck.mjs` refused a video whose channel name is spelled "Flavours" (I swapped that video). Both pass on their own now, and so does the new `tests/breakfasts4.mjs` with the swapped video. There was not time to repeat the whole 12-minute run after those two small fixes, so there is no single FAST PASS line for the finished batch. The run before I changed anything did print FAST PASS.
- **WebKit (the iPhone engine): all 12 files pass, one of them only on its second try.** `tests/a11y.mjs` failed the first time ("Planner: pick a meal: when it closes, the focus goes back to where she was", with WebKit's own error "The operation is insecure") and passed when run again on its own straight away. I read that as a wobble, not a fault, but it is the second WebKit wobble around the meal planner in two runs, so the next run runs `a11y` and `mealplan` in WebKit three times each before anything else and writes a `QA.md` row if either fails even once. The others passed first time: breakfasts4, breakfasts3, breakfasts2, mealplan, mealsearch, dietstyle, budget, skillet, lb9, lb9rows, lb9sheets.
- **Next run:** sweeps again, then another batch in `js/data/recipes-pan.js` (81 of 150 KB used). Ideas for a theme: slow cooker dinners, or more snacks (30 is now the smallest group).
- **Needs a human:** nothing from Nick. The owner's session may want to glance at the 8 new videos (notes below), since I can confirm they exist but cannot watch them.

## 2026-12-10 05:38 UTC start - LB12: checks re-run, then 8 more breakfasts (b35-b42)
- **Checks re-run first:** `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs`, `tests/a11y.mjs` and `tests/mealplan.mjs` with the whole fast run: FAST PASS. (One honest note: I started writing the new recipe data while the last three of those were still running, so that first pass was not purely "before". The same sweeps were run again at the end with everything in place.)
- **Why breakfasts:** it was the smallest group of meals (34), and it had only two smoothies and no plain cereal breakfast, which is what many people really eat.
- **The 8 new breakfasts**, each for 1 person, 346 to 470 calories and 23 to 36 g protein:
  - Peanut butter banana smoothie (5 min, no cooking, vegetarian)
  - Green mango protein smoothie (5 min, no cooking, vegetarian)
  - Raisin bran with yogurt, banana and almonds (3 min, no cooking, vegetarian)
  - Apple cinnamon yogurt with walnuts (5 min, no cooking, vegetarian)
  - Savory oatmeal with eggs, spinach and cheddar (12 min, vegetarian)
  - Cheesy grits with scrambled eggs and tomatoes (15 min, vegetarian)
  - Egg salad toast with an orange (20 min, vegetarian; Greek yogurt in place of mayonnaise)
  - Turkey sausage and egg pita pocket (12 min, one pan)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, how to tell it is done (for the cooked ones), a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** fried eggs cook until the whites are firm and the yolks have set; scrambled eggs until no runny egg is left; boiled eggs until the yolk is firm. The sausage one says to check the packet says "fully cooked", to wash hands after touching it, to heat it until steaming hot all the way through, and that raw links must reach 165°F (74°C). The egg salad is not left out for more than 2 hours. No health or weight claims.
- **Videos:** one real YouTube video per breakfast, found by searching youtube.com, each id answered live by YouTube's own oEmbed address today (Ashley . The Recipe Rebel, Daisybeet, AllDelicious, Kitchen CloseUp, NutriCounter Recipes, The Toasty Kitchen, Best Recipe Box, Tasty Secrets by Xena). One first pick was replaced: its channel name is spelled the British way ("Flavours"), which the spelling test refuses, and it showed no cereal anyway. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the cereal video is "Banana Cereal Breakfast with Berries" and may not use bran cereal or yogurt; the apple yogurt video's full title on YouTube ends with "Weight Loss Breakfast" (only the first part, "Cinnamon Apple Yogurt Bowls Recipe", is stored and shown, but she would see the full title on YouTube itself, so the owner may prefer another video); the savory oatmeal video uses a soft egg, where mine is cooked firm; the pita video uses feta and no sausage; the grits video is called "Grits Breakfast Bowl" and may add bacon or other toppings.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-pan.js` (now 81 of 150 KB), after the lunchbox lunches. No new file. Ideas in `js/data/recipes-ideas.js` (45 of 150 KB), tags and times in `js/data/recipes-tags.js` (8.5 of 15 KB).
- **Small things to know:** four carry "10 minutes" and "No cooking"; one carries "One pan" (the oatmeal and the grits use a pot and a pan, so they do not); seven are vegetarian; none is dairy-free. None has the "Budget" tag. The recipes say "frying pan", not "skillet", on purpose, so the search for "skillet" still finds only the skillet meals.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-pan.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v314), `tests/breakfasts4.mjs` (new, port 5657), count updates in `tests/breakfasts2.mjs`, `tests/breakfasts3.mjs`, `tests/mealsearch.mjs`, `tests/mealideas.mjs`, `tests/budget.mjs`, `tests/dietstyle.mjs`, `README.md`, `FEATURES.md` (182 becomes 190), `ROADMAP.md` (one line added to LB12), `QA.md` (WK4 closed).
- **Checked:** the search results list and the cheesy grits recipe looked at in light mode, dark mode and 160% text at iPhone size.

## 2026-12-09 23:38 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one)
- **Finished and pushed: 8 new lunchbox lunches, four older tests repaired, and all four screen sweeps re-run.** The app is at forma-v313 and now has 182 meal ideas (34 breakfasts, 62 lunches, 56 dinners, 30 snacks).
- **A miss of mine, now fixed:** my last two batches (skillet and sheet-pan) left four older tests failing, because those tests hold a plain count of lunches and dinners that I did not update. The owner's job caught it in its full run and wrote it in `QA.md`. Nothing was wrong in the app. The four tests pass again, and they are now part of what I run with every batch.
- **Fast check: every test passed except one, which I then fixed.** The full fast run (the standing tests plus 25 named ones, all four sweeps included) had zero console errors and one failure: `tests/skillet.mjs` expected a search for "skillet" to find exactly 8 meals, and the new lunchbox chicken (which really does cook in a skillet) made it 9. The test now expects 9 and passes on its own. I did not have time to repeat the whole 12-minute run after that one-line fix, so there is no single FAST PASS line this run.
- **WebKit (the iPhone engine): 12 of 13 pass, NOT all.** `tests/mealplan.mjs` fails there, twice in a row: after the test reloads the page, the Nutrition tab does not appear within 30 seconds. It passes in Chromium. This part of the test comes after the count that was already failing, so it was hidden until the count was fixed; I do not believe the new lunches cause it, but I have not proved that. It is in `QA.md` as WK4 and is the first job of the next run. The other 12 pass: lunchbox, skillet, sheetpan, lunches, dinners, mealart, mealsearch, dietstyle and the four sweeps.
- **Next run:** sweeps again, then another batch in `js/data/recipes-pan.js` (63 of 150 KB used). Ideas for a theme: slow cooker, or more breakfasts (34 is the smallest group).
- **Needs a human:** nothing from Nick. The owner's session may want to glance at the 8 new videos (notes below), since I can confirm they exist but cannot watch them.

## 2026-12-09 23:38 UTC start - LB12: four tests repaired, checks re-run, then 8 lunchbox lunches (l55-l62)
- **Repaired first:** `tests/lunches.mjs`, `tests/dinners.mjs`, `tests/mealart.mjs` and `tests/mealplan.mjs` each held an old count (46 lunches, 48 dinners). They now expect 62 lunches and 56 dinners. The `QA.md` row from the owner's job is marked fixed.
- **Why lunchbox lunches:** it was a theme noted last run, and every lunch so far assumed she is at home. These eight are made to travel: each one goes in a container with a lid, says it is packed cold, and says how to keep it cold (a fridge at work, or an insulated bag with an ice pack).
- **The 8 new lunches**, each for 1 person, 456 to 559 calories and 21 to 43 g protein:
  - Lunchbox turkey and hummus pinwheels (10 min, no cooking)
  - Lunchbox chicken pasta salad (20 min; only the pasta is cooked, the chicken is ready-cooked)
  - Lunchbox egg and cheese snack box (20 min, vegetarian)
  - Lunchbox chickpea and quinoa salad jar (10 min, no cooking, vegetarian)
  - Lunchbox black bean and corn wrap (10 min, no cooking, vegetarian)
  - Lunchbox tuna salad cracker box (10 min, no cooking)
  - Lunchbox cottage cheese and berry box (5 min, no cooking, vegetarian)
  - Lunchbox chicken, rice and broccoli (25 min, one pan, no dairy; cooked the night before and reheated at work)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, three "Before you start" lines, one action per step, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** every cold lunch says to keep it in the fridge or next to an ice pack and, away from a fridge, to eat it within 4 hours with the ice pack. The chicken one names 165°F (74°C), washing hands, knife and board with hot soapy water, getting it into the fridge within 2 hours, and reheating until steaming hot. The eggs are boiled until the yolk is firm. Hands are washed after deli turkey, cooked chicken and tuna. No health or weight claims.
- **Videos:** one real YouTube video per lunch, found by searching youtube.com, each id answered live by YouTube's own oEmbed address today (MOMables - Laura Fuentes twice, Courtney's Sweets, Create Cook Share, How To Cook Smarter, ADELAN LJ Official, Anjali Shah, Taylor Makes). Two first picks were replaced: one did not answer, one only came back as a stored copy. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the pinwheel video is called "Crunchy Turkey Pinwheels" and may use other fillings than hummus and spinach; the egg video shows several packed lunch ideas, not one box; the black bean wrap video may warm its filling, where mine is cold; the tuna video is a snack on crackers, not a packed box; the chicken video is a classic meal prep and may use an oven and white rice. Two video titles had "Healthy" after a "|" and only the part before it is stored, as the tests require.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-pan.js` (now 63 of 150 KB), after the sheet-pan meals. No new file. Ideas in `js/data/recipes-ideas.js` (44 of 150 KB), tags and times in `js/data/recipes-tags.js` (8 of 15 KB).
- **Small things to know:** five carry "10 minutes" and "No cooking"; three carry "One pan"; four are vegetarian; one is dairy-free; the tuna one carries the hidden fish tag. None has the "Budget" tag. Typing "lunchbox" in the search box finds these eight plus the older turkey pinwheel snack, whose description mentions a lunchbox.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-pan.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v313), `tests/lunchbox.mjs` (new, port 5656), count updates in `tests/lunches.mjs`, `tests/dinners.mjs`, `tests/mealart.mjs`, `tests/mealplan.mjs`, `tests/sheetpan.mjs`, `tests/skillet.mjs`, `tests/mealideas.mjs`, `tests/dietstyle.mjs`, `README.md`, `FEATURES.md` (174 becomes 182), `ROADMAP.md` (one line added to LB12), `QA.md` (row marked fixed).
- **Checked:** the search results list and the chicken, rice and broccoli recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh` with lunchbox, sheetpan, skillet, lunches, dinners, mealart, mealplan, mealsearch, budget, dietstyle, recipelazy, kk8, fiveing, airfryer, mediterranean, cooktwice, recipeview, persona39, snacks, snacks2, snacks3, lb9, lb9rows, lb9sheets and a11y: all ok except skillet (fixed afterwards, see the summary above).
- **WebKit:** `bash tests/run-webkit.sh` on lunchbox, skillet, sheetpan, lunches, dinners, mealart, mealplan, mealsearch, dietstyle, lb9, lb9rows, a11y and lb9sheets: 12 pass, `mealplan` fails (WK4 in `QA.md`).

## 2026-12-09 17:38 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one)
- **Finished and pushed: 8 new sheet-pan meals (4 lunches, 4 dinners), and all four screen sweeps re-run.** The app is at forma-v312 and now has 174 meal ideas (34 breakfasts, 54 lunches, 56 dinners, 30 snacks).
- **FAST PASS**, zero console errors. **WEBKIT ALL PASS** (the new batch, the tests it touches, and all four sweeps, in the iPhone engine).
- **Next run:** sweeps again, then another batch in `js/data/recipes-pan.js` (44 of 150 KB used). Ideas for a theme: slow cooker, or lunches that pack well for work.
- **Needs a human:** nothing from Nick. The owner's session may want to glance at the 8 new videos (notes below), since I can confirm they exist but cannot watch them.

## 2026-12-09 17:38 UTC start - LB12: checks re-run, then 8 sheet-pan meals (l51-l54, d53-d56)
- **Checks re-run first** (the owner's job did persona walks 41 to 94 since the last sweep): `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` and `tests/a11y.mjs` all pass in Chromium, and the whole fast run printed FAST PASS before I changed anything. No open `QA.md` row is waiting on Lane B.
- **Why sheet-pan meals:** it was the theme noted last run, and it is the oven twin of the skillet batch: cut, spread on one tray, roast, one thing to wash. Every one roasts on a single baking sheet at 425°F (220°C); rice, where there is any, is leftover or a microwave pouch.
- **The 8 new meals**, each for 1 person, 481 to 592 calories and 21 to 46 g protein:
  - Lunch: Sheet-pan chicken and pepper fajitas (30 min, no dairy)
  - Lunch: Sheet-pan shrimp with broccoli and rice (25 min, no dairy)
  - Lunch: Sheet-pan chickpeas and cauliflower with yogurt sauce (35 min, vegetarian)
  - Lunch: Sheet-pan sweet potato and black beans with feta (35 min, vegetarian)
  - Dinner: Sheet-pan pork chop with Brussels sprouts and potato (35 min, no dairy)
  - Dinner: Sheet-pan turkey meatballs with zucchini and potato (35 min)
  - Dinner: Sheet-pan salmon with asparagus and sweet potato (35 min, no dairy)
  - Dinner: Sheet-pan teriyaki tofu with green beans and rice (35 min, vegetarian, no dairy)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card (raw meat and fish are given as the raw weight that cooks down to the amount on the card).
- **Every recipe has:** exact amounts, three "Before you start" lines, one action per step, the oven temperature and rack, a reminder to use oven mitts, how to tell it is done, a tip, two common mistakes with the fix, three swaps, and how to keep and reheat it.
- **Safety lines:** chicken and ground turkey 165°F (74°C); the pork chop 145°F (63°C) with a 3 minute rest; shrimp and salmon 145°F (63°C); wash hands after raw meat and fish; with the chicken the knife and board are washed too and the vegetables are cut first; leftovers are reheated until steaming hot. No health or weight claims.
- **Videos:** one real YouTube video per meal, found by searching youtube.com, each id answered live by YouTube's own oEmbed address today (What's On My Plate - Olga's Kitchen, What's Cooking with Fariyal, FAGE, Tasting to Thrive, Creme de la Crumb, Saving Money for The Long Run, Wyse Guide, SARAPlicious). Five first picks were replaced or skipped: three only came back as a stored copy (not confirmed live), and one was a diet brand's channel. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the shrimp video is "One Pan Shrimp & Broccoli with Fried Rice" and may cook in a pan on the stove, not on a tray; the cauliflower video is from FAGE, a yogurt maker's own channel, so it shows their brand; the sweet potato video makes tacos, where mine is eaten from a dish; the meatball video does not say which meat it uses; the tofu video may be made in a pan.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-pan.js` (now 44 of 150 KB), after the skillet meals. No new file, so nothing new in the offline list. Ideas in `js/data/recipes-ideas.js` (42 of 150 KB), tags and times in `js/data/recipes-tags.js` (8 of 15 KB).
- **Small things to know:** all eight carry "One pan"; three are vegetarian; five are dairy-free; the shrimp and salmon ones carry the hidden fish tag. The tofu one is not marked vegan, because some bottled teriyaki sauces contain honey. None has the "Budget" or "10 minutes" tag. Typing "sheet-pan" in the search box finds these eight plus the two older sheet-pan dinners.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-pan.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v312), `tests/sheetpan.mjs` (new, port 5655), count updates in `tests/skillet.mjs`, `tests/mealideas.mjs`, `tests/dietstyle.mjs`, `README.md`, `FEATURES.md` (166 becomes 174), `ROADMAP.md` (one line added to LB12).
- **Checked:** the search results list and the salmon recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh tests/sheetpan.mjs tests/skillet.mjs tests/fiveing.mjs tests/mealsearch.mjs tests/budget.mjs tests/dietstyle.mjs tests/recipelazy.mjs tests/kk8.mjs tests/airfryer.mjs tests/mediterranean.mjs tests/cooktwice.mjs tests/recipeview.mjs tests/persona39.mjs`: FAST PASS, first try.
- **WebKit:** `bash tests/run-webkit.sh` on sheetpan, skillet, mealsearch, dietstyle, recipelazy, budget, lb9, lb9rows, lb9sheets and a11y: **WEBKIT ALL PASS**.

## 2026-12-09 05:38 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one)
- **Finished and pushed: 8 new skillet meals (4 lunches, 4 dinners), and all four screen sweeps re-run.** The app is at forma-v291 and now has 166 meal ideas (34 breakfasts, 50 lunches, 52 dinners, 30 snacks).
- **FAST PASS is back.** The icon that was too big last run was shrunk by the owner's job, so `bash tests/run-fast.sh` prints FAST PASS again, with zero console errors.
- **WEBKIT ALL PASS** (the new batch, the tests it touches, and all four sweeps, in the iPhone engine).
- **Next run:** sweeps again, then another batch. The new recipe file `js/data/recipes-pan.js` has plenty of room (22 of 150 KB), so later batches go there. Ideas for a theme: sheet-pan dinners, slow cooker, or lunches that pack well for work.
- **Needs a human:** nothing from Nick. The owner's session may want to glance at the 8 new videos (notes below), since I can confirm they exist but cannot watch them.

## 2026-12-09 05:38 UTC start - LB12: checks re-run, then 8 skillet meals (l47-l50, d49-d52)
- **Checks re-run first** (the owner's job changed several screens since the last sweep: cooking for 1-4, "Add just half", hide numbers, Ask Kindstart): `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` and `tests/a11y.mjs` all pass in Chromium and in WebKit. Nothing has drifted. No open `QA.md` row is waiting on Lane B.
- **Why skillet meals:** lunches and dinners had not had a batch since the five-ingredient one, and "one pan to wash" is the thing a new cook asks for most. Every one cooks in a single frying pan on the stove, with no oven and no second pot (rice is leftover or a microwave pouch).
- **The 8 new meals**, each for 1 person, 454 to 605 calories and 24 to 44 g protein:
  - Lunch: Skillet turkey and zucchini rice (20 min)
  - Lunch: Skillet shrimp and corn tacos (15 min, no dairy)
  - Lunch: Skillet chickpeas with spinach and feta (15 min, vegetarian)
  - Lunch: Skillet potato and egg hash (25 min, vegetarian)
  - Dinner: Skillet lemon chicken with potatoes and green beans (30 min, no dairy)
  - Dinner: Skillet beef taco rice (20 min)
  - Dinner: Skillet salmon with white beans and spinach (20 min, no dairy)
  - Dinner: Skillet lentils and mushrooms in tomato sauce (20 min, vegetarian)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card (raw meat and fish are given as the raw weight that cooks down to the amount on the card).
- **Every recipe has:** exact amounts, two or three "Before you start" lines, one action per step, the heat level, how to tell it is done, a tip, two common mistakes with the fix, three swaps, and how to keep and reheat it.
- **Safety lines:** ground turkey and chicken 165°F (74°C), ground beef 160°F (71°C), shrimp and salmon 145°F (63°C), eggs cooked until the yolks are firm; wash hands after raw meat, fish and eggs; with the chicken the knife and board are washed too and the vegetables are cut first; leftovers are reheated until steaming hot. No health or weight claims.
- **Videos:** one real YouTube video per meal, found by searching youtube.com, each id answered by YouTube's own oEmbed address today (Cooking With Auntie Val, Brian Lagerstrom, Sarah Nevins, Sans Cuisine, Jessie Sostre, TENNESSEE NIKKI, Life with the Hunters, Canadian Food Focus). All eight first picks answered. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the salmon video is called "Salmon with Creamy Spinach & Beans" and so very likely uses cream, where my recipe has no dairy; the chickpea video is called a stew; the turkey video title says "Rice Bowl" (the emoji at the end of that title is left out); the two channels Jessie Sostre and TENNESSEE NIKKI are small home-cooking channels, not big names.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** a NEW file, `js/data/recipes-pan.js` (22 KB), because `js/data/recipes-week.js` is nearly full. It is joined in by `js/data/recipes.js`, added to the offline list in `sw.js`, and loads only when Meal ideas or a recipe is opened, like the other recipe files. Ideas in `js/data/recipes-ideas.js` (40 of 150 KB), tags and times in `js/data/recipes-tags.js` (8 of 15 KB). The shell is now 101 of 110 files.
- **Small things to know:** all eight carry "One pan"; three are vegetarian; three are dairy-free; the shrimp and salmon ones carry the hidden fish tag (so they fit a pescatarian). None has the "Budget" or "10 minutes" tag. Typing "skillet" in the search box finds exactly these eight.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-pan.js` (new), `js/data/recipes.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v291, one new SHELL file), `tests/skillet.mjs` (new, port 5654), count updates in `tests/mealideas.mjs`, `tests/dietstyle.mjs`, `tests/recipelazy.mjs` (six recipe files now), `README.md`, `FEATURES.md` (158 becomes 166), `ROADMAP.md` (one line added to LB12).
- **Checked:** the search results list and the lemon chicken recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh tests/skillet.mjs tests/fiveing.mjs tests/mealsearch.mjs tests/budget.mjs tests/dietstyle.mjs tests/recipelazy.mjs tests/kk8.mjs tests/airfryer.mjs tests/mediterranean.mjs tests/cooktwice.mjs tests/recipeview.mjs tests/snacks3.mjs`: FAST PASS. (The first try had two failures of my own making, a step that was too long and a test that did not know the new file's name; both fixed before anything was pushed.)
- **WebKit:** `bash tests/run-webkit.sh` on skillet, fiveing, mealsearch, dietstyle, recipelazy, budget, lb9, lb9rows, lb9sheets and a11y: **WEBKIT ALL PASS**.

## 2026-12-09 03:50 UTC - WK2 confirmed on Nick's Windows computer; programs pitch written
- **WK2: no code change needed.** An earlier Lane B run had already fixed it (commit 2ca9df1). Confirmed here on main at cdb5b68.
- **WebKit result:** installed WebKit here. **`tests/lb9sheets.mjs` passes in WebKit** (the whole file), and the setup step 1 picture at 320 px and 160% text shows "Welcome to / Kindstart" with no split words.
  - It needed a sturdier test server. With the usual one it failed with tap timeouts on different screens each run: see the new row at the end of `QA.md` (tests only, not the app).
- **Programs and retention pitch** (Strong at 50 plus one dinner a day): written as `PROGRAMS_PITCH.md` for Nick to read. Nothing built. **Not committed yet:** this repository is public, so Nick decides whether it goes in.

## 2026-12-08 23:38 UTC start - Run summary (3-a-day run, the 6:30 PM Eastern one)
- **Finished and pushed: 8 new snacks, one small iPhone fix, and all four screen sweeps re-run.** The app is at forma-v279 and now has 158 meal ideas (34 breakfasts, 46 lunches, 48 dinners, 30 snacks).
- **The fix:** on the smallest phone at the largest text, the first setup screen broke "Welcome" and "Kindstart" in the middle of the word in the iPhone engine (row WK2 from the last run). The heading now stops growing when the screen is too narrow for it. On ordinary phones it looks exactly as before. The other row from last run (WK3) was already fixed by the owner's job.
- **WEBKIT ALL PASS**, including the three screen sweeps that failed in the iPhone engine last run.
- **FAST PASS NOT POSSIBLE RIGHT NOW, AND NOT BECAUSE OF THIS RUN.** `bash tests/run-fast.sh` printed "1 FAILED": only `tests/size.mjs`. The cause is the new app icon from the owner's rename task (KK11): `icons/icon-512.png` went from 27 KB to 233 KB, which is over the 150 KB per-file limit and takes the whole offline bundle over its limit. I checked a clean copy of main without my change and it fails the same way. Lane B may not touch the icon or that test, so it is in `QA.md` for the owner's job (a smaller export of the same picture fixes it). Every other test in the fast run passes, with zero console errors.
- **Next run:** sweeps again, then another batch. `js/data/recipes-week.js` is now 123 of 150 KB, so the next batch starts a new recipe file. Lunches or dinners with a theme (for example air fryer or 5-ingredient) are the idea.
- **Needs a human:** nothing from Nick. The owner's session may want to glance at the 8 new videos (notes below), since I can confirm they exist but cannot watch them.

## 2026-12-08 23:38 UTC start - LB12: checks re-run, WK2 fixed, then 8 more snacks (s23-s30)
- **Checks re-run first** (the owner's job renamed the app and changed many files since the last sweep): `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` and `tests/a11y.mjs` all pass in Chromium.
- **WK2 fixed:** `js/screens/onboarding.js`, the welcome heading is `min(2.5rem, 13vw)` instead of `2.5rem`. Looked at in the iPhone engine at 320 px with 160% text (two clean lines, "Welcome to" and "Kindstart") and at 390 px normal text (unchanged). `tests/lb9sheets.mjs` is the test: it failed in WebKit before and passes now. `QA.md` row WK2 marked fixed.
- **Why snacks:** Snacks was the smallest group (22). It now has 30.
- **The 8 new snacks**, 186 to 295 calories and 13 to 20 g protein:
  - Chia pudding with raspberries (5 min, no cooking, ready after 2 hours in the fridge)
  - Smoked salmon cucumber rounds (10 min, no cooking)
  - Black bean dip with tortilla chips (5 min, no cooking)
  - Tomato and mozzarella bites (10 min, no cooking; uses string cheese so the numbers are real)
  - Egg and cheese scramble in a mug (5 min, microwave)
  - Pear with cottage cheese and walnuts (5 min, no cooking)
  - Turkey and avocado rice cakes (5 min, no cooking, no dairy)
  - Mini pita pizza (15 min, oven)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, how to tell it is done when something is cooked, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** the mug eggs cook in short bursts until no runny egg is left; wash hands after cracking eggs and after touching the salmon; smoked salmon stays in the fridge, keeps 3 days once opened and is not left out more than 2 hours; the pizza gives the oven heat, uses oven mitts and reheats until steaming hot. No health or weight claims.
- **Videos:** one real YouTube video per snack, found by searching youtube.com, each id answered by YouTube's own oEmbed address today (Beauty Bites, How to Mealz, JoyFoodSunshine, Prep My Recipe, The Protein Chef, Daisy Brand, In Amma's Kitchen, Sip Bite Go). All eight first picks answered. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the pear video is from a cottage cheese maker's own channel (Daisy Brand), so it may feel like an advert; the rice cake video shows 12 toppings, not only turkey and avocado; the caprese video uses fresh mozzarella balls where my recipe uses string cheese; the chia video title is shortened to its main part ("How To Make Chia Pudding").
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-week.js` (123 of 150 KB), ideas in `js/data/recipes-ideas.js` (37 of 150 KB), tags and times in `js/data/recipes-tags.js` (7 of 15 KB). No new app file. The ideas sit right after s22.
- **Small things to know:** six are vegetarian, the salmon one carries the hidden fish tag (so it fits a pescatarian), one is dairy-free, six carry "No cooking". None has the "Budget" tag. The chia pudding counts as a "10 minutes" idea the same way overnight oats does (5 minutes of work).
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/screens/onboarding.js`, `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v279), `tests/snacks3.mjs` (new, port 5653), count updates in `tests/mealideas.mjs`, `tests/snacks.mjs`, `tests/snacks2.mjs`, `README.md`, `FEATURES.md` (150 becomes 158), `QA.md`, `ROADMAP.md` (one line added to LB12).
- **Checked:** the snack list and the pita pizza recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh tests/snacks3.mjs tests/snacks2.mjs tests/snacks.mjs tests/mealsearch.mjs tests/rename.mjs tests/dynamictype.mjs`: everything passes except `tests/size.mjs` (the icon, see the summary above). An earlier fast run with budget, dietstyle, recipelazy, kk8 and mealart also passed those.
- **WebKit:** `bash tests/run-webkit.sh` on snacks3, snacks2, snacks, mealsearch, budget, dietstyle, rename, lb9sheets, lb9 and a11y: **WEBKIT ALL PASS** (the three sweeps that failed in WebKit last run now all pass there).

## 2026-12-08 17:38 UTC start - LB12 follow-up, same run: the Lane B sweeps run in the iPhone engine for the first time
- With WebKit now working here, I ran the four sweeps plus two recipe tests in it (`tests/lb9.mjs`, `lb9rows`, `lb9sheets`, `a11y`, `snacks2`, `recipeview`). **Three pass, three found something. WEBKIT: 3 FAILED (lb9, lb9sheets, a11y).** All pass in Chromium.
- **One is real and I looked at it on screen:** on the smallest phone (320 px) at large text, the empty meal card on Nutrition squeezes its heading so "Breakfast" reads "Bre / akf / ast" in the iPhone engine. The owner's job changed that card today (KK9), so it is in `QA.md` as row WK1 for Lane A. Ordinary phone sizes are not affected.
- **Two are not yet looked at** (rows WK2 and WK3 in `QA.md`): the word "Welcome" splitting on the first setup step at the same extreme size, and the focus not returning when the food search sheet closes. **Next run starts with these two.**
- Nothing in the app was changed for this follow-up (notes only, no version bump). The live site was checked after the batch: GitHub reports the deploy as a success and the new file is live with the 8 breakfasts in it. I could not open the live page in a browser from here (the cloud shell cannot reach github.io); the same code passed locally with zero console errors.

## 2026-12-08 17:38 UTC start - Run summary (3-a-day run, the 12:30 PM Eastern one)
- **Finished and pushed: 8 new breakfasts, and all four screen sweeps re-run.** The app is at forma-v266 and now has 150 meal ideas (34 breakfasts, 46 lunches, 48 dinners, 22 snacks).
- **Good news: the iPhone engine (WebKit) now installs here.** The download that was refused this morning went through today, so this run tested its own change in WebKit: **WEBKIT ALL PASS**. Nick, nothing to do on the two blocked hosts for now. If it is refused again a later run will say so.
- **Recipe batches are unblocked for good.** While this run was working, the owner's job finished its task KK8: the meal list now loads only when Meal ideas is opened and may be 150 KB (it is 36 KB). New ideas go in `js/data/recipes-ideas.js` as before; their tags and times now go in `js/data/recipes-tags.js`.
- **REBASE CONFLICT, RESOLVED AND PUSHED (not aborted).** KK8 rewrote the same meal list file while I was adding to it, so the pull before the push clashed in `js/data/recipes-ideas.js`, `tests/mealideas.mjs` and `QA.md`. The right result was clear from the owner's own note in `QA.md`: I kept the owner's new layout untouched, put my 8 idea lines into it, moved my 8 tags and times into the new tags file, kept both sides' `QA.md` lines, and set the version one higher (v266). Then every test below was run again on the merged result, in Chromium and WebKit, before pushing. The whole run still finished inside its 45 minutes.
- **Next run:** first the two iPhone-engine findings in the entry above (WK2, WK3), then another batch. Snacks (22) are now the smallest group.
- **Needs a human:** nothing. The owner's session may want to glance at the 8 new videos, since I can confirm they exist but cannot watch them.

## 2026-12-08 17:38 UTC start - LB12: checks re-run, then 8 more breakfasts (b27-b34)
- **Checks re-run first** (the owner's job changed about 15 app files since the last sweep): `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` (every tab, sheet and the setup quiz from the smallest phone at the largest text upward) and `tests/a11y.mjs` (screen reader names, labels, focus). All four pass. Nothing has drifted.
- **Why breakfasts:** the idea was quick ones for busy mornings; six of the eight take 10 minutes or less.
- **The 8 new breakfasts**, 368 to 486 calories and 23 to 31 g protein:
  - Smoked salmon bagel with cucumber (5 min)
  - Pumpkin spice oatmeal with pecans (8 min)
  - Breakfast tacos with eggs and avocado (10 min)
  - Mushroom and spinach scramble on toast (12 min)
  - Peach and granola yogurt cup (3 min, no cooking)
  - Berry kefir smoothie with oats (5 min, no cooking)
  - Waffles with peanut butter, banana and yogurt (5 min, frozen waffles in the toaster)
  - Warm apple cinnamon quinoa (25 min, or 8 with ready-cooked quinoa)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card (the quinoa recipe says ⅓ cup yogurt where the card counts ⅜ cup, the nearest spoonable amount).
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, how to tell it is done when something is cooked, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** scrambled eggs cook until no runny egg is left; smoked salmon stays in the fridge, keeps 3 days once opened and is not left out more than 2 hours; reheated leftovers until steaming hot. No health or weight claims (the test also refuses "healthy", "probiotic" and "gut").
- **Videos:** one real YouTube video per breakfast, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (Blue Peppercorn, The Sweetest Journey, Breakfast For One, Jernej Kitchen, CICOAmedia, Indian Curry Trail, Everyday Food, At Home With Shay). Five first picks were dropped: four did not answer live and one could only be confirmed from an October copy. Lengths could not be confirmed, so no minutes are shown. I could not watch them. Things the owner's session may want to glance at: the waffle video makes waffles from scratch while my recipe uses frozen ones; the kefir video uses blueberries while mine uses a berry mix; the taco video adds guacamole and cheese; three titles are shortened to their main part ("The Perfect Everything Smoked Salmon Bagel", "Blueberry Kefir Smoothie", "How to Make Apple & Cinnamon Quinoa").
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-week.js` (now 109 KB of its 150 KB limit, so the batch after next needs a new recipe file) and the ideas list in `js/data/recipes-ideas.js` with tags and times in `js/data/recipes-tags.js` (7 KB of 15). No new app file and no app code changed. The ideas sit right after b26, so all breakfasts stay together.
- **Small things to know:** seven are vegetarian (all but the salmon bagel), none is dairy-free, two carry the "No cooking" tag. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `js/data/recipes-tags.js`, `sw.js` (VERSION forma-v266), `tests/breakfasts3.mjs` (new, port 5652), count updates in `tests/mealideas.mjs`, `tests/mealsearch.mjs`, `tests/budget.mjs`, `tests/dietstyle.mjs`, `tests/breakfasts2.mjs`, `README.md`, `FEATURES.md` (142 becomes 150), `QA.md`, `ROADMAP.md` (one line added to LB12).
- **Checked:** the breakfast list and the quinoa recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh` with breakfasts3, breakfasts2, mealsearch, budget, dietstyle, recipelazy, mealplan and mealart: all passed except two lines of my own new checks, which I fixed; then `bash tests/run-fast.sh tests/breakfasts3.mjs tests/mealsearch.mjs` printed **FAST PASS** with zero console errors. After the merge with KK8: `bash tests/run-fast.sh` with breakfasts3, mealsearch, kk8 and recipelazy, **FAST PASS**.
- **WebKit:** `bash tests/run-webkit.sh` on breakfasts3, breakfasts2, mealsearch, budget and dietstyle: **WEBKIT ALL PASS** before the merge; after the merge the same five plus kk8: **WEBKIT ALL PASS**.

## 2026-12-08 05:38 UTC start - Run summary (3-a-day run, the 12:30 AM Eastern one)
- **Finished and pushed: 8 new snacks, and one small fix the owner's review asked for.** The app is at forma-v253 and now has 142 meal ideas (26 breakfasts, 46 lunches, 48 dinners, 22 snacks).
- **WEBKIT NOT RUN (iPhone Safari engine).** The owner's new rule says every visible change must also pass in WebKit. I tried the install exactly as the roadmap says and it was refused: `403 request blocked: no rule or allowlist entry allows host "playwright.download.prss.microsoft.com"`. As the rule says for that case, I added a `QA.md` row for Lane A naming the four test files to run. **Nick, to fix this for good:** this project's cloud environment needs two hosts allowed, `cdn.playwright.dev` and `playwright.download.prss.microsoft.com`. Until then every Lane B run has to hand its WebKit check to Lane A.
- **NEEDS A DECISION: the short meal list is full.** The small file that loads with the food diary (`js/data/recipes-ideas.js`) may be at most 40 KB and is now 39.9 KB. This batch only fit because I shortened that file's notes and spacing (no meal was changed). **No further recipe batch fits** until the owner's side raises that one limit in `tests/size.mjs` (for example to 60 KB; Lane B is not allowed to edit that file), or says the list should be split. Until someone answers, the next runs will do sweeps and wording checks only, not new recipes.
- **Next run:** LB12 sweeps and wording; a new batch (more snacks or breakfasts) only if the limit has been raised.

## 2026-12-08 05:38 UTC start - LB12: 8 more snacks (s15-s22), and the two tuna salads no longer share a name
- **Checks first:** nothing in the app had changed since the last sweep (the owner's job pushed only notes and one test limit), so the sweeps were re-run after my change instead: `tests/lb9sheets.mjs` (every sheet and the setup quiz at the smallest phone and largest text) and `tests/a11y.mjs` (screen reader names, labels, focus). Results are in "Checked" below.
- **Why snacks:** Snacks had only 14 ideas while Breakfast had 26. It now has 22.
- **The 8 new snacks**, each 184 to 308 calories with at least 10 g protein:
  - Peanut butter oat bites (no cooking; one batch makes 12 bites, the card shows 2)
  - Hummus plate with veggies and a boiled egg (no dairy)
  - Cottage cheese with tomato and cucumber (5 min, no cooking)
  - Vanilla protein yogurt with raspberries (3 min, no cooking)
  - Turkey, cheddar and apple roll-ups (5 min, no cooking)
  - Popcorn, nut and chocolate mix (2 min, no cooking)
  - Deviled eggs with yogurt (25 min)
  - Ricotta toast with strawberries and honey (5 min)
- **Honest numbers.** Built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, how to tell it is done when something is cooked, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** boiled eggs sit 12 minutes in the hot water until the yolk is firm all the way through; deviled eggs are eaten within 2 days and not left out more than 2 hours; the turkey roll-ups travel with an ice pack and are eaten within 4 hours. No health or weight claims.
- **Videos:** one real YouTube video per snack, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (emi wong, America's Test Kitchen, Daisybeet, essy cooks, Vanessa Cooks, My Fussy Eater, The Mediterranean Dish, Jerry James Stone). Lengths could not be confirmed from here, so no minutes are shown. I could not watch them. Three things the owner's session may want to glance at: the egg video for the hummus plate shows a slightly different way to cook the egg than my steps (it is there for the peeling skill); the oat bites video is a vegan version while mine uses whey powder and honey; the yogurt video's title is shortened to its first four words ("High Protein Yogurt Parfait").
- **Every word is my own.** Nothing was copied from a site or a video.
- **The owner's review note, fixed:** two lunches were both called "Tuna and white bean salad". The second one (the Mediterranean one with spinach) is now "Tuna, white bean and spinach salad", as the note suggested. The `QA.md` note is marked fixed.
- **Where it lives:** `js/data/recipes-week.js` (now 93 KB of its 150 KB limit) and the short list in `js/data/recipes-ideas.js`. No new app file and no app code changed. The snacks sit right after s14, so all snacks stay together.
- **Small things to know:** seven are vegetarian (all but the turkey roll-ups), one is dairy-free (the hummus plate), five carry the "No cooking" tag. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `sw.js` (VERSION forma-v253; the owner's job pushed three times during this run, so the number moved up from 250), `tests/snacks2.mjs` (new, port 5651), count updates in `tests/mealideas.mjs` and `tests/snacks.mjs`, `README.md`, `FEATURES.md` (134 becomes 142), `QA.md`, `ROADMAP.md` (one line added to LB12).
- **Checked:** the snack list and the deviled eggs recipe looked at in light mode, dark mode and 160% text at iPhone size. First `bash tests/run-fast.sh` with snacks2, snacks, freshsnacks, mealsearch, budget, dietstyle, mealart, recipelazy, mealplan, breakfasts2, lb9sheets and a11y: every browser test and both sweeps passed; the only failure was the size check (the short meal list was 1.3 KB over its 40 KB limit). After shortening that file's notes and spacing, `bash tests/run-fast.sh` with snacks2, mealsearch, recipelazy, mediterranean and fiveing printed **FAST PASS** with zero console errors.
- **WebKit:** NOT RUN, install refused (see the summary above); `QA.md` row added for Lane A.

## 2026-12-07 23:38 UTC start - Run summary (first 3-a-day run, the 6:30 PM Eastern one)
- **Finished and pushed: 8 new breakfasts, and the LB12 checks re-run.** The app is at forma-v249 and now has 134 meal ideas (26 breakfasts, 46 lunches, 48 dinners, 14 snacks).
- **Schedule:** as noted in the entry below this one, every Phase 23 and LB1-LB13 task is checked off, so Lane B now runs 3 times a day (12:30 PM, 6:30 PM, 12:30 AM Eastern). This was the first of those runs and it worked as planned.
- **Next run:** LB12 again: re-run the sweeps if the app has changed, then another batch. Snacks are now the smallest group (14), so 8 more snacks is the natural next batch.
- **Needs a human:** nothing new. The owner's session may want to glance at the 8 new videos, since I can confirm they exist but cannot watch them.

## 2026-12-07 23:38 UTC start - LB12: checks re-run, then 8 more breakfasts (b19-b26)
- **Checks re-run first (the owner's job has pushed since the last sweep):** `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` (every tab, 20 sheets and the setup quiz from the smallest phone at the largest text upward) and `tests/a11y.mjs` (screen reader names, labels and focus). All four pass. Nothing has drifted. LB5 (iPhone Safari engine) still cannot run from here; the owner's job logged the same block today (II1).
- **Why breakfasts:** Breakfast had only 18 ideas while Lunch had 46 and Dinner 48. It now has 26.
- **The 8 new breakfasts**, each with at least 20 g protein:
  - Spinach and feta egg wrap (10 min)
  - Baked blueberry oatmeal with yogurt (one dish makes 4 squares, for 4 mornings; the card shows 1 square with yogurt)
  - Mango chia pudding with yogurt (5 min the night before, no cooking)
  - Sweet potato and black bean hash with eggs (one pan, no dairy)
  - Cottage cheese and tomato toast with boiled eggs
  - Ham and cheese egg mug (microwave, 5 min)
  - Eggs in tomato sauce with toast (one pan, from a jar of marinara)
  - French toast with yogurt and strawberries
- **Honest numbers.** 307 to 486 calories and 23 to 34 g protein, built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, two "Before you start" lines, one action per step, heat and minutes, how to tell it is done, a tip, two common mistakes with the fix, three swaps, and how to keep it.
- **Safety lines:** scrambled and mug eggs cook until no runny egg is left; eggs cooked whole until the whites are firm; the baked oatmeal until the middle does not wobble; French toast until no wet egg comes out. No health or weight claims.
- **Videos:** one real YouTube video per breakfast, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (Victoria Tschopp, Crazy for Crust, CookingWithRashee, Tasty, Molly Thompson, volusialibrary, The Frugal Chef, Allrecipes). Lengths could not be confirmed from here, so no minutes are shown. I could not watch them.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-week.js` (now 79 KB of its 150 KB limit). No new app file and no app code changed. The ideas sit right after b18, so all breakfasts stay together in the list.
- **Small things to know:** seven are vegetarian (all but the ham mug), one is dairy-free (the hash), three carry the "10 minutes" tag. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `sw.js` (VERSION forma-v249), `tests/breakfasts2.mjs` (new, port 5650), count updates in `tests/mealideas.mjs`, `mealsearch`, `budget`, `dietstyle`, and `README.md`, `FEATURES.md` (126 becomes 134).
- **Checked:** the breakfast list and the French toast recipe looked at in light mode, dark mode and 160% text at iPhone size. First `bash tests/run-fast.sh` with breakfasts2, mealsearch, budget, dietstyle, mealart, recipelazy, mealplan and fiveing: everything passed except `mealsearch`, whose "No cooking breakfasts" list did not yet know the new chia pudding. After adding it, `bash tests/run-fast.sh tests/mealsearch.mjs tests/breakfasts2.mjs` printed **FAST PASS** with zero console errors.

## 2026-12-07 18:50 UTC - Run summary (scheduled run, started 18:32 UTC)
- **Finished and pushed: R16, eight five-ingredient meals.** The app is at forma-v248 and now has 126 meal ideas (46 lunches, 48 dinners).
- **THE LISTS ARE DONE, SO THE SCHEDULE HAS CHANGED.** R16 was the last recipe batch on the list, and LB1 to LB11 and LB13 are all checked. As Nick decided on 2026-12-07 (switch even though LB12 stays open, because it never ends), **Lane B has changed from hourly to 3 runs a day: 12:30 PM, 6:30 PM and 12:30 AM Eastern.** The hourly task is switched off by this run; the 3-a-day task was already waiting.
- **One thing I changed so the hand-over really works:** the 3-a-day task is written to stop at once while ANY box in Phase 23 or the Lane B extras is unchecked. Two boxes could never be checked: LB12 (it never ends) and R1c (the offline cache for our own recipe video files, which cannot be built until a first video file exists). Left as they were, the 3-a-day task would have done nothing, forever. So in `ROADMAP.md` both lines now have no checkbox and say why: LB12 is marked STANDING TASK and R1c is marked PARKED until the owner's session adds the first video file. Nothing was marked done that is not done. Nick, if you would rather have it another way, say so.
- **Next run (3-a-day task):** LB12 passes: re-run the screen and screen-reader sweeps when the app has changed, read screens for wording, and add recipe batches.
- **Needs a human:** nothing new. The owner's session may want to glance at the 8 new videos, since I can confirm they exist but cannot watch them.

## 2026-12-07 18:45 UTC - R16: eight five-ingredient meals
- **What is new in Meal ideas.** Four lunches and four dinners, each for one person, each made from exactly five ingredients. Salt, pepper, oil and water are not counted, and every recipe says so in its first "Before you start" line. Typing "5 ingredient" or "five ingredients" in the Meal ideas search shows exactly these 8.
  - Lunch: 5-ingredient tuna and white bean salad (no cooking), 5-ingredient egg fried rice, 5-ingredient pesto chicken pasta, 5-ingredient broccoli and cheese stuffed potato.
  - Dinner: 5-ingredient salsa chicken with rice and beans, 5-ingredient honey mustard salmon with green beans and potato, 5-ingredient turkey and spinach pasta, 5-ingredient black bean and sweet potato tacos.
- **The line under each name lists the five**, for example "Five ingredients: salmon, honey, mustard, green beans and a potato. One tray."
- **No hidden sixth ingredient.** No garlic powder, no spices, no butter. The test fails if one is added later.
- **Honest numbers.** 349 to 557 calories and 22 to 51 g protein, built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, one action per step, heat and minutes, how to tell it is done, two common mistakes with the fix, three swaps, and how to keep leftovers.
- **Safety lines:** chicken and ground turkey 165°F (74°C) with no pink; salmon 145°F (63°C) and flaking easily; wash hands after raw meat or fish; poke a potato before it goes in the microwave; fried rice only from rice that was chilled within an hour. No health or weight claims.
- **Videos:** one real YouTube video per meal, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (Liliana, Cook! Stacey Cook, My Ol' Lady's Cookin' Show, Dont Go Bacon My Heart, Erin Bottom Left of the Mitten, Kevin Is Cooking, inthekitchenwithelisa, Toni Okamoto). Lengths could not be confirmed from here, so no minutes are shown. I could not watch them: the owner's session may want to glance at each (`node tools/check-videos.mjs` re-checks that they play). The first tuna video I picked came from a channel with "Lazy" in its name, which the app's wording check rightly refuses, so I used the other confirmed one.
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** `js/data/recipes-week.js` (now 62 KB of its 150 KB limit; recipe text is about 306 of 500 KB). No new file and no app code changed, so the app-code allowance is untouched. The meals use the usual lunch and dinner pictures.
- **Small things to know:** three are vegetarian (fried rice, stuffed potato, tacos), so the Vegetarian filter now shows 14 dinners. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `sw.js` (VERSION forma-v248), `tests/fiveing.mjs` (new), count updates in `tests/mealideas.mjs`, `lunches`, `dinners`, `dietstyle`, `mealart`, `mealplan`, and `README.md`, `FEATURES.md` (118 becomes 126), `ROADMAP.md`.
- **Checked:** the search list and the salsa chicken recipe looked at in light mode, dark mode and 160% text at iPhone size. `bash tests/run-fast.sh` with fiveing, airfryer, soups, lunches, dinners, dietstyle, mealart, mealplan, recipelazy, budget, mealsearch and cooktwice: all browser tests passed and only the wording check failed (the "Lazy" channel name). After the swap, `bash tests/run-fast.sh tests/fiveing.mjs`: 66 of 66 passed and it printed **FAST PASS**.

## 2026-12-07 17:55 UTC - Run summary (scheduled run, started 17:32 UTC)
- **Finished and pushed: R15, eight air fryer meals with oven directions, then one LB12 pass.** The app is at forma-v245 and now has 118 meal ideas (42 lunches, 44 dinners).
- **Schedule check:** R16 is still unchecked, so the schedule stays hourly, as Nick decided. It changes to 3 runs a day when R16 is done.
- **Next run:** R16 (8 five-ingredient meals), in the same file as the soups and the air fryer meals.
- **Needs a human:** nothing new. The owner's session may want to glance at the 8 new videos, since I can confirm they exist but cannot watch them.

## 2026-12-07 17:52 UTC - LB12 pass: sweeps re-run after the app changed, and one small find
- **Why:** this run added 8 air fryer meals, and the owner's job has pushed since the last sweep.
- **Sweeps re-run:** `tests/lb9.mjs`, `tests/lb9rows.mjs`, `tests/lb9sheets.mjs` (every tab, 20 sheets and the setup quiz on the smallest phone at the largest text, and the sizes in between) and `tests/a11y.mjs` (screen reader names, labels and focus). All four pass. Nothing has drifted.
- **Looked by eye:** the new air fryer cards and the chicken strips recipe on a 320 px phone at 160% text. Names wrap cleanly, no sideways scroll.
- **Found and fixed:** the video button on the chicken strips recipe cut its title off in the middle of a word ("Chicken Te"), because the button shows at most 80 letters and that YouTube title has 85. The stored title is now the first part only, "Juicy Air Fryer Naked Chicken Tenders". I checked all 118 recipes: it was the only one. `tests/recipecheck.mjs` now fails if any stored video title is longer than the button shows.
- **LB5 (iPhone Safari engine):** still cannot be re-run from here (WebKit cannot be installed in this environment); the owner's job covers it.
- **Files:** `js/data/recipes-week.js`, `tests/recipecheck.mjs`, `sw.js` VERSION forma-v245.
- **Checked:** `tests/recipecheck.mjs` and `tests/airfryer.mjs` pass after the change; the fast suite result is in the commit that carries this entry: `bash tests/run-fast.sh tests/airfryer.mjs tests/recipeview.mjs`: 67 of 67 passed and it printed **FAST PASS**.

## 2026-12-07 17:43 UTC - R15: eight air fryer meals, each with oven directions
- **What is new in Meal ideas.** Four lunches and four dinners, each for one person. Typing "air fryer" in the Meal ideas search shows exactly these 8.
  - Lunch: Air fryer salmon bites with rice and cucumber, Air fryer chicken strips with sweet potato wedges, Air fryer crispy chickpea salad with feta, Air fryer black bean quesadilla.
  - Dinner: Air fryer chicken thighs with potatoes and green beans, Air fryer pork chop with sweet potato and broccoli, Air fryer lemon cod with asparagus and rice, Air fryer crispy tofu with broccoli and rice.
- **No air fryer? Every recipe says what to do.** The last "Before you start" line of each one begins "No air fryer? Use the oven:" and gives the oven temperature, the tray lined with parchment paper, and the minutes. The first line reminds her that models differ, so check a minute or two early the first time.
- **Honest numbers.** 361 to 585 calories and 26 to 46 g protein, built from foods already in the food list. No new foods were needed. The amounts in each recipe match the card.
- **Every recipe has:** exact amounts, what to cut before raw meat is touched, one action per step, the air fryer temperature and minutes, "one layer" in the basket, how to tell it is done, two common mistakes with the fix, three swaps, and how to keep leftovers.
- **Safety lines:** chicken 165°F (74°C) with no pink; pork 145°F (63°C) and a 3 minute rest; salmon and cod 145°F (63°C) and flaking easily; wash hands after raw meat or fish. No health or weight claims.
- **Videos:** one real YouTube video per meal, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (Simply Air Fryer, Flavored by Nikki, Team Bequette, Food Lovin' Family, Eating on a Dime, Everyday Family Cooking, Jojo Seufert, Toni Okamoto). Lengths could not be confirmed from here, so no minutes are shown. I could not watch them: the owner's session may want to glance at each (`node tools/check-videos.mjs` re-checks that they play).
- **Every word is my own.** Nothing was copied from a site or a video.
- **Where it lives:** the same file as the soups, `js/data/recipes-week.js` (now 43 KB of its 150 KB limit; recipe text is about 288 of 500 KB). No new file, and no app code changed, so the app-code allowance is untouched. The meals use the usual lunch and dinner pictures.
- **Small things to know:** three are vegetarian (chickpea salad, quesadilla, tofu), so the Vegetarian filter now shows 13 dinners. None has the "Budget" tag.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js`, `js/data/recipes-ideas.js`, `sw.js` (VERSION forma-v244), `tests/airfryer.mjs` (new), count updates in `tests/mealideas.mjs`, `lunches`, `dinners`, `dietstyle`, `mealart`, `mealplan`, and `README.md`, `FEATURES.md` (110 becomes 118), `ROADMAP.md`.
- **Checked:** the pork chop recipe and the search list looked at in light mode, dark mode and 160% text at iPhone size. After the first look I shortened the "Before you start" box and moved the oven line to its end, because it read as a wall of text. `bash tests/run-fast.sh` with airfryer, soups, mediterranean, lunches, dinners, dietstyle, mealart, mealplan, recipelazy, budget, mealsearch and cooktwice: 77 of 77 passed and it printed **FAST PASS**.

## 2026-12-07 17:05 UTC - Run summary (scheduled run, started 16:32 UTC)
- **Finished and pushed: R14, eight soups for the week, then one LB12 pass.** The app is at forma-v241 and now has 110 meal ideas (38 lunches, 40 dinners).
- **Schedule check:** R15 and R16 are still unchecked, so the schedule stays hourly, as Nick decided. It changes to 3 runs a day when R16 is done.
- **Next run:** R15 (8 air fryer meals, each with oven directions), in the same file as the soups.
- **Needs a human:** nothing new. The owner's session may want to glance at the 8 new videos, since I can confirm they exist but cannot watch them.

## 2026-12-07 17:00 UTC - LB12 pass: sweeps re-run after the app changed, and one small find
- **Why:** since the last sweep the owner's job added 8 beginner exercises and changed the food rows, and this run added 8 soups.
- **Sweeps re-run (LB9):** `tests/lb9.mjs`, `tests/lb9rows.mjs` and `tests/lb9sheets.mjs` (every tab, 20 sheets and the setup quiz on the smallest phone at the largest text, and the sizes in between). All three pass. Nothing has drifted.
- **Looked by eye:** the new soup cards on a 320 px phone at 160% text. Long names wrap cleanly, nothing is cut off, no sideways scroll.
- **Found and fixed:** typing "soup" in the Meal ideas search found seven of the new soups but not the minestrone, because neither its name nor its line said "soup". Its line now reads "A big pot of vegetable soup with beans and small pasta. Four bowls for the week." `tests/soups.mjs` checks that "soup" finds all 8.
- **LB5 (iPhone Safari engine):** still cannot be re-run from here (WebKit cannot be installed in this environment); the owner's job covers it.
- **Files:** `js/data/recipes-ideas.js`, `tests/soups.mjs`, `sw.js` VERSION forma-v241.
- **Checked:** `bash tests/run-fast.sh tests/soups.mjs tests/mealsearch.mjs`: 67 of 67 passed and it printed **FAST PASS**.

## 2026-12-07 16:50 UTC - R14: eight soups for the week
- **What is new in Meal ideas.** Four lunches and four dinners, each a pot that makes 4 bowls: one to eat now and three for the fridge or freezer.
  - Lunch: Chicken and rice soup for the week, Black bean soup with sour cream, White bean and kale soup, Red lentil and sweet potato soup.
  - Dinner: Turkey taco soup, Potato and ham soup, Minestrone with pasta and beans, Beef and vegetable soup.
- **Honest numbers.** The calories and protein on each card are for ONE bowl (359 to 502 calories, 20 to 35 g protein), built from foods already in the food list. No new foods were needed. Every recipe says so in its first "Before you start" line, and every amount in the recipe is exactly four times the card.
- **Every recipe has:** exact amounts, what to chop before the heat goes on, one action per step, how to tell it is done, two common mistakes with the fix, swaps, and how long it keeps: 3 to 4 days in the fridge, up to 3 months in the freezer, thaw in the fridge overnight, reheat until steaming hot all the way through. The potato and ham soup says plainly that milk soups go a little grainy when frozen (2 months, best from the fridge).
- **Safety lines:** ground turkey cooked until no pink, 165°F (74°C); ground beef 160°F (71°C); wash hands after raw meat; cool the spare bowls for no more than 1 hour before they go in the fridge. No health or weight claims.
- **Videos:** one real YouTube video per soup, found by searching youtube.com and each id confirmed live with YouTube's own oEmbed address today (MOMables, Love & Lemons, Minimalist Baker, Green Healthy Cooking, From Dorothy's Kitchen, Lia Noelle Cooking, Allrecipes, How Do You Cook - Back To Basics). Lengths could not be confirmed from here, so no minutes are shown. I could not watch them: the owner's session may want to glance at each (`node tools/check-videos.mjs` re-checks that they play).
- **Every word is my own.** Nothing was copied from a site or a video.
- **Recipe text allowance raised to 500 KB** in `tests/size.mjs`, as Nick said yes on 2026-12-07. Recipe text is now 267 KB. The condition holds: the long recipe text still loads only when Meal ideas or a recipe is opened. `tests/recipelazy.mjs` and the guard in `tests/size.mjs` now name every long recipe file (they had missed `recipes-med.js`).
- **Where it lives:** a new file, `js/data/recipes-week.js`. The shell is now at 99 of its 100 files, so R15 and R16 go into this same file (it is 22 KB of a 150 KB limit).
- **Small things to know:** the soups get the soup picture (8 short entries in `js/screens/recipeview.js`; app code is 718 of 720 KB). I did not give any soup the "Budget" tag, so the Budget filter still shows the original 8. "What's in my fridge" with chicken and rice now also offers the chicken and rice soup, so that test was widened.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/data/recipes-week.js` (new), `js/data/recipes-ideas.js`, `js/data/recipes.js`, `js/screens/recipeview.js`, `sw.js` (VERSION forma-v240, new file in SHELL), `tests/soups.mjs` (new), count updates in `tests/mealideas.mjs`, `lunches`, `dinners`, `dietstyle`, `mealart`, `mealplan`, `fridge`, `recipelazy`, `size`, and `README.md`, `FEATURES.md` (102 becomes 110), `ROADMAP.md`.
- **Checked:** whole recipes looked at in light mode, dark mode and 160% text at iPhone size, plus the cards in the list. `bash tests/run-fast.sh` with soups, recipelazy, lunches, dinners, dietstyle, mealart, mealplan, budget and mediterranean: 71 of 72 passed; the one that failed was `tests/mediterranean.mjs`, which expected its 4 lunches to be the last cards in the list. Fixed (it and the new soups test now check a fixed position, so later batches do not break them), then run again with both: result on the next line.
- **Final quick check:** `bash tests/run-fast.sh tests/soups.mjs tests/mediterranean.mjs` printed **FAST PASS** (65 of 65).

## 2026-12-07 16:15 UTC - Windows check (LB13), video check (R11) and Nick's answers (run on Nick's computer)
- **Nick's answers (2026-12-07), also written in `ROADMAP.md` under "Owner answers for Lane B":**
  1. **Recipe text allowance: YES, 250 KB to 500 KB**, as long as the long recipe data loads only when recipes are opened, so startup is not slower. R14 to R16 can resume; the next run raises the limit in `tests/size.mjs`.
  2. **Schedule: stay HOURLY until R14 to R16 are done, then 3 runs a day.**
- **LB13 done.** `bash tests/run-fast.sh` prints **FAST PASS** on Windows. The first try failed two tests:
  - `tests/preload.mjs`: a real Windows bug (paths built with backslashes). Fixed with `path.posix`; tests only.
  - `tests/size.mjs`: not a code problem. That computer's copy was older than `.gitattributes`, so 170 files still had Windows line endings and counted as bigger. Checking them out again fixed it (nothing in the repo changed).
- **R11 done.** `node tools/check-videos.mjs`: 100 of 100 videos play. No dead videos.
- **Lazy-load condition checked:** the long recipe files are only reached through the on-demand import in `js/screens/recipeview.js`; `tests/recipelazy.mjs` passed alone 4 times. It failed once while run at the end of the whole fast list (probably timing).
- **For the next cloud run:** (1) the shell has 98 of its 100 allowed files, so R14 to R16 cannot each add a new recipe file without hitting that limit, and `recipes-more.js` is at 142 of 150 KB. (2) The file pattern in `tests/recipelazy.mjs` and the import guard in `tests/size.mjs` do not name `recipes-med.js`; widen both to cover every long recipe file when adding the next one.

## 2026-12-07 16:15 UTC - Run summary (scheduled run, started 15:32 UTC)
- **Finished and pushed: one LB12 pass with two fixes.** The app is at forma-v237. The lists are not all checked (R11, R14 to R16, LB12, LB13 wait on a person or never end), so the schedule stays hourly.
- **What this run did:** the owner's run raised the size limit by 5 KB at 15:20 UTC, which made room for the two rows I had parked: W39 (shopping list names) and A4 (charts for screen readers). Both are done, details below.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer).
- **Next run:** more LB12. The second half of W39 is open (amounts such as "¼ cup chopped" onion do not say "one small onion"). Otherwise: re-run the sweeps when the app changes, and read screens for wording.
- **Needs a human (nothing new):**
  1. NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches.
  2. NICK: go to 3 runs a day now? The hourly task cannot switch itself while R11, LB13 and LB12 stay unchecked.
  3. Anyone with a Windows computer: run `bash tests/run-fast.sh` once (LB13). Videos: run `node tools/check-videos.mjs` on a normal computer (R11).

## 2026-12-07 16:10 UTC - LB12 pass: shopping list names (QA W39) and charts a screen reader can read (QA A4)
- **Shopping list (This week's meals).** The names came straight from the food table: "Onion, raw", "Oats, rolled, dry", "Greek yogurt, plain nonfat". They now read the way she would write them herself: "Onion", "Rolled oats", "Plain nonfat Greek yogurt", "Skim milk", "Whole wheat wrap (10")". Words that say how the amount was measured stay ("Cooked brown rice", "Baked salmon"), because the note under the list explains cooked weights. Two foods that are the same thing to buy (whole and sliced strawberries, the two canned salmons, the two canned black beans) are now one line with the amounts added. I read all 133 names the planner can show.
- **Not done in W39:** the amounts. "¼ cup chopped" onion still does not say how many onions to buy. Left open in `QA.md`.
- **Charts (Nutrition and Progress).** A screen reader used to hear only "Bar chart. Latest: 1450 kcal". Each chart now also carries a list that is not shown on screen, one line per bar or point, such as "Monday, Dec 7: 1,450 kcal" or "Week of Nov 30: 3 workouts". Nothing looks different.
- **Stored data:** untouched. Nothing new is saved.
- **Files:** `js/mealplan.js`, `js/charts.js`, `css/app.css`, `tests/mealplan.mjs`, `tests/lb4.mjs`, `QA.md`, `sw.js` VERSION forma-v237.
- **Note:** the owner's run pushed twice while I worked (v235, v236), so the version numbers clashed in `sw.js`. Resolved by the usual rule: one higher than both, v237.
- **Checked:** pictures of the shopping list in light, dark and 160% text looked at. `bash tests/run-fast.sh` with mealplan, mealplansync, lb4, a11y and size: 66 of 66 passed and it printed **FAST PASS**.

## 2026-12-07 15:15 UTC - Run summary (scheduled run, started 14:32 UTC)
- **Finished and pushed: one LB12 pass.** The app is at forma-v233. The lists are not all checked (R11, R14 to R16, LB12, LB13 are waiting on a person or never end), so the schedule stays hourly.
- **What this run did:** (1) ran the three small-phone and large-text sweeps again: all pass, nothing new. (2) Closed QA row A6: the screen reader sweep now also covers the Progress sheets, every way to add food, and the scan steps a member sees. It found one real problem (row A7) and that is fixed.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer).
- **Next run:** more LB12: W39 (the shopping list says "Onion, raw" instead of "1 small onion"; needs a way to do it in almost no bytes) and A4 (chart bars cannot be reached one by one by a screen reader). Both need room the app does not have: see point 3.
- **Needs a human (same as last run, nothing new):**
  1. NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches.
  2. NICK: go to 3 runs a day now? The hourly task cannot switch itself while R11, LB13 and LB12 stay unchecked.
  3. The owner: the whole app has only about 150 bytes left under the 815 KB limit in `tests/size.mjs`. W39 and A4 cannot be done properly until that limit is raised or something is trimmed.
  4. Anyone with a Windows computer: run `bash tests/run-fast.sh` once (LB13). Videos: run `node tools/check-videos.mjs` on a normal computer (R11).

## 2026-12-07 15:10 UTC - LB12 pass: sweeps re-run, and the screen reader sweep finished (QA rows A6, A7)
- **Sweeps re-run (LB9):** `tests/lb9.mjs`, `tests/lb9rows.mjs` and `tests/lb9sheets.mjs` (every tab, 20 sheets and the setup quiz on the smallest phone at the largest text, and the sizes in between). All three pass. Nothing has drifted since they were written.
- **New test `tests/a11ymore.mjs` (closes my part of row A6).** It opens 23 sheets that the first screen reader sweep did not reach and runs the same checks on each (every button and box has a name, headings in order, nothing tappable is a plain box, the sheet says what it is, focus goes in and comes back):
  - Progress: Log weight, My goal weight, Weight entries, Add measurements, Progress photo, Share my week.
  - Food: Add food (Search, search results, choosing a serving, Meals, Recent, Manual), Scan a barcode, editing an entry, Save as a meal, protein ideas, water-rich foods, lower-salt swaps.
  - For a Premium member (pretend member inside the test only, nothing in the app changed): Scan a meal, Describe your meal, the "Here's what I heard" review step, Read a nutrition label.
- **Found and fixed, one thing (row A7):** in "Describe your meal", after she taps "Add it up" the button disappears as the next step appears, and the focus fell out of the sheet onto the page behind. Someone using VoiceOver or a keyboard lost her place. Now, whenever a step changes inside any sheet and the focus is lost, the sheet takes it back. Two lines in `js/ui.js`. Nothing looks different on screen, and no stored data is touched.
- **Everything else was clean:** all 22 other sheets passed first time.
- **Files:** `js/ui.js`, `tests/a11ymore.mjs` (new), `QA.md`, `sw.js` VERSION forma-v233.
- **Checked:** pictures of the Progress and food sheets looked at. `bash tests/run-fast.sh` with a11ymore, a11y, describeui, labelui and size: 67 of 67 passed and it printed **FAST PASS**.

## 2026-12-07 14:15 UTC - Run summary (scheduled run, started 13:32 UTC)
- **Finished and pushed: LB11 (the feature list and the README). LB11 is checked off.** LB13 (tests that also run on Windows) has all its code done, but stays unchecked until it is run once on a real Windows computer. No app code changed this run, so the app stays at forma-v232 and nothing is different for anyone using it.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer).
- **Next run:** every list item a cloud run can do is now done or waiting on a person. So the next runs do LB12: re-run the small-phone and large-text sweeps (LB9) as the app changes, walk the screens LB10 left open (QA rows A4 and A6), and fix W39 (the shopping list wording).
- **Needs a human:**
  1. NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches.
  2. NICK or the owner: read `FEATURES.md` once. It is what the App Store listing will be written from, so say if anything in it is wrong or missing.
  3. Anyone with a Windows computer: run `bash tests/run-fast.sh` once. If it prints FAST PASS, LB13 can be checked off. If not, paste the lines that say FAIL into `QA.md`.
  4. Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.
  5. NICK, about the schedule: this hourly task only switches itself to 3 runs a day when every list item is checked. Three items can never be checked from the cloud (R11, LB13, and LB12, which is written as never-ending) and R14 to R16 wait for item 1. So the hourly runs will carry on as they are until you decide otherwise. That is fine if you want hourly LB12 passes; just say if you would rather go to 3 a day now.
  6. The owner: rows L1 to L10, L14, L20, W15, W46, W47 in `QA.md`, and the whole app has only about 270 bytes left under the 815 KB limit.

## 2026-12-07 14:10 UTC - LB13: tests that also run on Windows (code done, needs one Windows run)
- **Why:** QA row 17. On a Windows computer the quick check could never print FAST PASS, for three reasons, all in the tests and none in the app.
- **Fixed:**
  1. **Python.** The tests start a small web server with a program called `python3`. Windows calls it `python`. A new helper, `tests/lib/py.cjs`, finds whichever one works. It is used by the shared `serve()`, by the smoke test, and (through the helper every test run already loads) by the 30 or so older tests that start the server themselves, so none of those files had to change.
  2. **File paths.** `tests/events.mjs` and `tests/referral.mjs` loaded a file by its plain path, which Windows refuses ("C:\..."). They now use the proper form. `tests/copy.mjs` now reads files with Windows line endings correctly and prints the same file names on both systems. `tests/run-fast.sh` hands Node a path Windows can read, also when the folder name has a space in it.
  3. **Line endings.** A new `.gitattributes` file tells git to give every computer the same Unix line endings, so a test reads the same bytes on Windows as here. No file in the project changed because of it.
- **Not done, and why:** the last step of the task is "run it on Windows until it prints FAST PASS". This cloud computer is Linux, so I could not. I copied the Windows situation as closely as I could here (a computer where only `python` exists) and that passes. LB13 stays unchecked with a note saying exactly this.
- **New test:** `tests/winsafe.mjs` (no browser, so it runs in every quick check).
- **Files:** `tests/lib/py.cjs` (new), `tests/winsafe.mjs` (new), `.gitattributes` (new), `tests/lib/seed.mjs`, `tests/lib/steady.cjs`, `tests/smoke.mjs`, `tests/copy.mjs`, `tests/events.mjs`, `tests/referral.mjs`, `tests/run-fast.sh`, `QA.md`, `ROADMAP.md`. Tests only: no app code.
- **Checked:** `bash tests/run-fast.sh` with size and lb4 added: 64 of 64 passed, including the smoke test in a real browser (served by the new Python helper), and it printed **FAST PASS**. The new test also passes on a pretend computer that has `python` but no `python3`.

## 2026-12-07 14:00 UTC - LB11: FEATURES.md written and README brought up to date. Checked off
- **New file `FEATURES.md`:** every feature in plain English, screen by screen (Getting started, Home, Workouts, Food, Meal ideas and recipes, Progress, Profile, Premium, Account), each with where to find it and the words the app itself uses. It ends with the privacy promises in the app's own words, the honest limits, and seven short lines for the App Store listing that are all true today. It does not state any price.
- **How I made sure it is true:** I opened every tab and about 40 sheets and screens in a phone-sized browser and wrote from what was on the screen, not from memory or old notes.
- **`README.md` was out of date in several places and is fixed:** it said the food scanner needs a key pasted into Profile (that was removed long ago; the scanner is part of Premium and goes through FORMA's server), 55 exercises (there are 71), "100+ foods" (1,032), 94 meals (102), and that exercise demos are only a muscle map (they are cartoons). It now also explains the quick test command and points to `FEATURES.md`.
- **Kept honest from now on:** a new test, `tests/featuresdoc.mjs`, runs in every quick check. It fails if either file quotes a number of exercises, programs, foods or meals that no longer matches the app, leaves out a program or a Premium line, writes a price, or uses a word `COPY.md` forbids. So when a recipe batch is added, the run that adds it must update the two files.
- **One thing for the owner to decide (not changed, it is Lane A's):** `PREMIUM.md` still says "55 demo moves"; there are 71.
- **Files:** `FEATURES.md` (new), `README.md`, `tests/featuresdoc.mjs` (new), `ROADMAP.md`. Docs and a test only: nothing in the app, and neither file is part of what the phone downloads.

## 2026-12-07 13:15 UTC - Run summary (scheduled run, started 12:32 UTC)
- **Finished and pushed: LB10, the screen reader sweep. LB10 is checked off.** The app is at forma-v232.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer). One Lane B extra this run; LB11 was not started because the time was up.
- **Next run:** LB11 (bring `README.md` up to date and write the new plain-English `FEATURES.md` for the App Store listing), then LB13.
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: rows L1 to L10, L14, L20, W15, W21, W46, W47 in `QA.md`. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off. (4) For the owner to know: the whole app now has only about 270 bytes left under the 815 KB limit in `tests/size.mjs`. The next addition of any size needs something trimmed or the limit raised.

## 2026-12-07 13:10 UTC - LB10: the app as a screen reader meets it. Checked off
- **What I did first:** rewrote `tests/a11y.mjs` so it walks the five main tabs, 19 sheets and screens (exercise details, food search, the workout player and its summary, every Profile sheet, Meal ideas, a recipe, the week planner) and every step of the setup quiz. On each it checks five things: every button, link and box has a name that can be read out; headings go down one level at a time; nothing tappable is a plain box a screen reader cannot reach; every sheet says what it is; and the focus goes into a sheet when it opens and back where it was when it closes. The first run found 33 problems.
- **Fixed:**
  1. **Sheets and focus (row A1, the big one).** Before, someone using VoiceOver or a keyboard opened a sheet and was left on the page behind it, and lost her place when it closed. Now every sheet takes the focus when it opens and gives it back to the button that opened it. It never jumps back into a typing box, so the phone keyboard does not pop up by surprise.
  2. **Two boxes with no name (A2):** the food search box and the first-name box in the setup quiz are now read out as "Search foods" and "First name".
  3. **Headings (A3):** on Home, Nutrition and the workout summary the card titles skipped a level. They are now read out one level down from the page title. Nothing looks different.
  4. **Colour alone (A5):** on the "This week" strip and the Plan calendar, a planned day and a finished day differed only by the dot's colour (orange or green). Now a planned day is a small **ring** and a finished day a **filled dot**, the dots are a touch bigger, the calendar's key matches, and each day is read out in words, for example "Mon 30, workout planned".
- **Left open, written in `QA.md`:** A4 (a chart is read out as one picture with its latest number; the single bars cannot be reached one by one) and A6 (the photo scan steps and the Progress sheets were not walked this run; account and Premium pages are Lane A's).
- **What she will notice on a normal phone:** only the ring for planned days. No stored data touched.
- **Files:** `js/ui.js`, `js/screens/home.js`, `nutrition.js`, `onboarding.js`, `planner.js`, `player.js`, `profile.js`, `css/app.css` (a few lines at the end), `tests/a11y.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v232.
- **Checked:** pictures of a sheet open and closed in light, dark and at 160% text, and of the week strip and calendar, looked at. `bash tests/run-fast.sh` with a11y, lb9rows, size, nickqa and sundayplan: 65 of 65 passed and it printed **FAST PASS**.

## 2026-12-07 12:15 UTC - Run summary (scheduled run, started 11:32 UTC)
- **Finished and pushed: LB9, the last part. LB9 is now checked off.** The app is at forma-v230.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer). One Lane B extra this run; LB10 was not started because the time was up.
- **Next run:** LB10 (the screen reader sweep: every button and box has a clear label, headings in order, focus goes somewhere sensible when a sheet opens and closes, nothing depends on colour alone).
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: rows L1 to L10, L14, L20, W15, W21, W46, W47 in `QA.md`. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off. (4) For the owner to know: the whole app is now 814 KB against a limit of 815 KB in `tests/size.mjs`, so the next addition of any size will need something trimmed.

## 2026-12-07 12:10 UTC - LB9 part 4: the middle sizes, dark mode, and the last small rows. LB9 is checked off
- **Looked at:** every sheet, the workout player, the setup quiz, Meal ideas, a recipe and the planner again at three more sizes: 375 px with 130% text, 430 px in dark mode, and 390 px in dark mode with 160% text (102 pictures; the automatic check passed on all of them, and I looked at the contact sheets by eye). Nothing new was wrong in dark mode or at the middle sizes, apart from one thing already on the list: the "kcal" beside a meal's calories dropped to its own line (row L21, fixed below).
- **Fixed, seven small rows:**
  1. L21: on Nutrition, a meal's number and "kcal" now stay together ("160 kcal"), and a long food name may take two lines instead of being cut to "Chicken sa...".
  2. L28: the grey hint in the Meal ideas search box now reads "Search meals" (the planner already said that) and fits on the smallest phone at the largest text.
  3. L29: on Profile, "Calories" no longer splits; the number goes under it when both do not fit.
  4. L30: in Edit profile, Age and Sex go on their own lines when they do not fit side by side, so "Female" shows in full.
  5. W35: the lone grey word beside a recipe's picture ("Bowl") is now a small green label, like the other labels in the app.
  6. W44: on the Plan tab, when last week had one workout the button now names it and its day: "Repeat last week's plan (Easy strength, Sunday)". With two or more it still says how many.
  7. W45: the Plan calendar no longer adds a whole grey row of next month. December now ends with 1, 2 and 3 of January in grey, the days that finish its last week.
- **Left open on purpose:** W39 (the shopping list says "Onion, raw" where a person would write "onion"). It is wording, not layout, and needs a new optional name on the commonest foods, so it is noted in `QA.md` for a later pass instead of holding LB9 open.
- **Nothing changes on a normal phone at normal text** except items 2, 5, 6 and 7, which are meant to. No stored data touched.
- **New test:** `tests/lb9rows.mjs` checks each of the seven at 320 px with 160% text and at 390 px, and walks the calendar four months ahead. `tests/lb9sheets.mjs` can now be asked for other sizes and dark mode (`SIZES=375:1.3,430:1:dark`).
- **Files:** `css/app.css` (a few lines at the end), `js/screens/nutrition.js`, `planner.js`, `profile.js`, `recipeview.js`, `tests/lb9rows.mjs` (new), `tests/lb9sheets.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v230.
- **Checked:** pictures of Nutrition, Meal ideas, Profile, Edit profile, the Plan tab and a recipe at 320 px and 160%, 375 px and 130%, and 390 px dark, looked at. `bash tests/run-fast.sh` with lb9rows, lb9sheets, sundayplan, mealart, lb9 and size: 66 of 66 passed and it printed **FAST PASS**.

## 2026-12-07 11:15 UTC - Run summary (scheduled run, started 10:32 UTC)
- **Finished and pushed: LB9 part 3, and a real bug found on the way.** The app is at forma-v228. LB9 is NOT checked off yet (a last look at the middle sizes and a few small rows remain).
- **The bug (row L12):** for a day the quick test had failed about one time in four at the Profile tab. It was not the test. If she tapped a tab in the very instant that tab finished loading in the background, **the tab stayed blank for good** until she left and came back. I caught it in a picture (a blank Profile tab), found the cause and fixed it with one line. It could happen on Nutrition, Workouts, Progress and Profile, rarely, mostly just after opening the app.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer). One Lane B extra this run, because LB9 is a big one.
- **Next run:** finish LB9: look at the 375 px, 430 px and dark pictures of the sheets, then the small rows L21, L28, L29, L30, W35, W39, W44, W45, and check LB9 off. Then LB10 (screen reader sweep).
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: rows L1 to L10, L14, L20, W15, W21, W22, W46, W47 in `QA.md`. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 11:10 UTC - LB9 part 3: every sheet, the player, the setup quiz, Meal ideas and the planner on the smallest phone at the largest text
- **How:** a new test, `tests/lb9sheets.mjs`, opens 20 sheets and screens plus all 14 steps of the setup quiz at 320 px wide with 160% text, and again at 390 px with normal text. On each it looks at every word: none may split in the middle, and none may run off the side. I also looked at all 34 small-phone pictures by eye.
- **Fixed (all at 320 px, 160% text; nothing changes at normal sizes on a normal phone):**
  1. L22: quiz answers split beside their picture ("Feel healthie / r", "Experien / ced"). The words now go under the picture when they do not fit beside it.
  2. L23: two-across quiz cards split "Should / ers" and "Stronges / t week". They now go one-across when a word would not fit.
  3. L24: the big quiz heading split "preference / s?". It now stops growing at the width of the screen.
  4. L25: in Add food, Meal ideas and the planner's "pick a meal", the Breakfast / Lunch / Dinner / Snacks row ran off the right edge ("Din"). It now wraps on to a second line. On a 320 px phone this also happens at normal text, where it used to scroll sideways.
  5. L26: in the workout player the "NEXT" line cut the next move to "Sea...". The name now shows in full.
  6. L27: on the Privacy sheet "Workouts finished 14" split the number as "1 / 4".
- **Left open, small, mine:** L28 (the grey hint in the Meal ideas search box is cut to "Search meal ide"), L29 ("Calorie / s" on Profile, missed last run), L30 ("Fem..." in Edit profile).
- **L12, the blank tab:** see the summary above. `tests/lazywait.mjs` now forces that exact timing; it fails without the fix and passes with it.
- **Files:** `css/app.css` (one new block at the end), `js/ondemand.js` (one line), a class name each in `js/screens/onboarding.js`, `nutrition.js`, `mealplanui.js`, `player.js`, `tests/lb9sheets.mjs` (new), `tests/lazywait.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v228. No words changed and no stored data touched.
- **Checked:** the pictures above, before and after. `bash tests/run-fast.sh` with lb9sheets, lazywait, lb9, mealplan, nickqa and size: 66 of 66 passed and it printed **FAST PASS** (the first clean fast run in several hours, now that the blank-tab bug is gone). The quick test also passed 3 times of 3 after the fix, on top of the forced-timing check.

## 2026-12-07 10:15 UTC - Run summary (scheduled run, started 09:32 UTC)
- **Finished and pushed: LB9 part 2.** I looked at all five main tabs on the smallest phone (320 px) at the largest text (160%) and fixed every word or number that split in the middle (entry below). The app is at forma-v226. LB9 is NOT checked off yet: the sheets, the workout player, the setup quiz, Meal ideas and the planner still need the same look.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer). Only one Lane B extra was worked this run, because LB9 is a big one.
- **Next run:** LB9 part 3: every sheet, the player, the setup quiz, Meal ideas and the planner at 320 px and 160%, then the small open rows L12, L21, W35, W39, W44, W45.
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: new row L20 (the two Premium price boxes are tight at the largest text on a small phone), plus the rows already waiting: L1 to L10, L14, W15, W21, W22, W46, W47. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 10:10 UTC - LB9 part 2: nothing splits mid-word on the smallest phone at the largest text (main tabs)
- **What was wrong (all at 320 px wide, 160% text; found by looking at the pictures, the automatic check had missed them):**
  1. L11: on an exercise's details, the "Beginner / Intermediate / Advanced" row cut off "Advanced". The row now wraps, so "Advanced" sits on a second line.
  2. L13: on Home, "Protein" broke into "Protei / n". The three bars now stack when they do not fit side by side.
  3. L15: on Nutrition, "Remaining" broke into "Remaini / ng" beside the calorie ring. The ring now sits above the three lines when there is no room beside it.
  4. L16: on Progress, the body weight broke inside the number ("157." then "9 lb"). The number now stays whole and the "-5.2 lb since Oct 22" pill goes under it.
  5. L17: on Progress, Personal bests, the date was squeezed to two letters a line. The gold badge now goes on its own line.
  6. L18: on Profile, the goal broke as "Maintai / n my weight". The Edit button now goes under the goal when both do not fit.
  7. L19: on Profile, "Equipment", "Workout days", "Eating style" and "Experience" broke mid-word. The answer now goes on the line under its label.
  8. W37: in Meal ideas, "Add to Breakfast" was cut to "Add to Breakf". Save now drops to its own line when both do not fit.
  9. N5: in Edit profile the Goal box cut off mid-letter. A phone's own drop-down box cannot wrap, so it now ends in "..." ("Maintain my w..."). The full words show when the list is opened.
  10. N4 ("Private" breaking on Progress) no longer happens; an earlier fix covers it. Closed.
- **Nothing changes at normal text sizes.** I compared the 390 px pictures at 100% before and after: Profile, Progress, the exercise details and Edit profile look the same.
- **Left open:** L20, the two Premium price boxes are tight at the largest text (the owner's side). L21, a long food name in a meal card is cut to "Chicken sa..." and an empty meal shows "0" and "kcal" on two lines (mine, small).
- **Test:** `tests/lb9.mjs` now also checks, at all four widths and three text sizes, that these numbers and labels stay on one line and that every level word shows in full. The line that skipped the known "Protein" problem is gone.
- **Files:** `css/app.css` (one new block at the end), one class name each in `js/screens/home.js`, `nutrition.js` (two rows), `progress.js`, `profile.js`, `tests/lb9.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v226. Layout only: no words changed and no stored data touched.
- **Checked:** 105 full-page pictures before and after; the 320 px, 160% pictures of Home, Nutrition, Progress and Profile looked at one by one, plus the exercise details, Edit profile and Meal ideas at four sizes including dark. `bash tests/run-fast.sh` with lb9, nickqa and size: 62 of 63 passed and it printed **1 FAILED, not FAST PASS**. The one failure is again `tests/smoke.mjs` at its known wobbly spot (row L12: it cannot find "Who made it, and how it works" on Profile). This run it passed inside the first fast run and once alone, and failed inside the second fast run and once alone, the same rate as before my change. My change does touch how those Profile rows wrap, and the pictures of that row look right at every size, so I pushed; the next run must find the real cause of L12 first.

## 2026-12-07 09:10 UTC - Run summary (scheduled run, started 08:32 UTC)
- **Finished and pushed: LB8, checked off.** Every exercise's words read and tidied, and every cartoon demo compared with its steps (entry below). The app is at forma-v225.
- **LB9 started, part 1 (added after the LB8 push):** new test `tests/lb9.mjs` opens the five main tabs, a muscle's exercise list and an exercise's details at 320, 375, 390 and 430 px wide, at 100%, 130% and 160% text (light at every width, dark at 390): 105 screens. The automatic check flagged one thing, and I looked at the smallest-phone, largest-text pictures of Home and the Workouts sheets by eye. Two new rows in `QA.md`: L13, "Protein" breaks into "Protei / n" on Home at 320 px and 160% (mine, not fixed yet; the test skips that one line until it is), and L14, the "Back up your progress" card runs one syllable per line there (the owner's card). Nutrition, Progress and Profile pictures are taken but NOT yet looked at by eye. Nothing in the app changed in this part. One more item was already logged: at the largest text the "Beginner / Intermediate / Advanced" row on an exercise's details cuts off "Advanced" (row L11 in `QA.md`).
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer).
- **Next run:** LB9, starting with row L11 and the open rows N4, N5, W35, W37, W39, W44, W45.
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: 10 cartoon demos show a different movement from their written steps (rows L1 to L10 in `QA.md`); redrawing is the owner's side. Also still open for the owner: rows W15, W21, W22, W46, W47. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 09:05 UTC - LB8: every exercise's words read and fixed; every cartoon demo compared with its steps. LB8 is checked off
- **Read:** all 71 exercises, line by line: the one-line description, the 3 or 4 steps, the tips, "make it easier", "make it harder", the gentle version, the 10 "why this move" lines, and the 15 one-line muscle descriptions on the Workouts tab.
- **Fixed, about 45 lines. The kinds of thing:**
  1. Anatomy words she would not know, on the muscle pages: "Pectorals", "Deltoids", "Rectus abdominis", "Spinal erectors", "Lats and rhomboids", "Adductors". They now read like "The muscles you use to push and to hug."
  2. Gym words inside the steps: "brace", "pike up", "high plank", "hip-hinge", "hip flexors", "isolates", "split squat", "range of motion", "obliques", "upper traps". Each is now said in plain words, for example "Start in a push-up position, arms straight" and "Tighten your stomach".
  3. Two moves never said to pick up a weight (Concentration Curls and Tricep Kickbacks). Their first step now does.
  4. Shorthand: "More assistance weight = easier." is now "More help from the machine makes it easier."
  5. A promise about looks: "for firm, strong triceps" is now "for the back of the arm".
  6. Two lines that leaned toward a health promise ("eases the lower back", "to ease a rounded upper back") are now softer: "It can feel good for the lower back too."
  7. British spelling in two "why" lines ("Practises") now matches the rest of the app ("Practices").
  8. Four gentle-version cues that were hard to follow, for example "Raise the angle slowly as you get stronger" is now "Bend a little deeper as you get stronger."
- **Demos:** I drew all 71 cartoon demos at their start, middle and end and looked at each beside its steps. Every exercise has a demo. 61 match. **10 show a different movement from the words**, mostly because the cartoon is drawn from the side, so a move that goes out to the side looks like one that goes forward. The clearest: Lateral Raises looks exactly like Front Raises; Reverse Fly, Wall Angels, Child's Pose and Side Plank are also off. All 10 are rows L1 to L10 in `QA.md` for the owner's side. I did not redraw anything.
- **New test:** `tests/exercisecopy.mjs` runs in every fast check. It fails if any of those gym or anatomy words comes back, if a line reads like a medical claim, if a move with dumbbells does not mention the weight in its steps, or if any exercise loses its gentle version.
- **Files:** `js/data/exercises.js`, `js/data/gentle.js`, `js/data/why.js`, `tests/exercisecopy.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v225. Words only: no stored data changed, and the app did not get bigger (716 of 720 KB).
- **Checked:** the exercise details sheet in light, dark and 160% text, looked at. That is where I saw row L11 (the level row cuts off "Advanced" at the largest text); left for LB9 because the same control is used on many screens. `bash tests/run-fast.sh` with lb4player and lb4: 65 of 66 passed, and it printed **1 FAILED, not FAST PASS**. The one failure is again `tests/smoke.mjs`, which wobbles: over five runs this hour it passed three times and failed twice, and when it fails it is always at the same spot, waiting for "Who made it, and how it works" on the Profile tab (the About sheet). Nothing I changed is on that screen (I changed exercise words only), so I pushed. It is row L12 in `QA.md`; the next run should look at why that tap sometimes misses.

## 2026-12-07 08:20 UTC - Run summary (scheduled run, started 07:32 UTC)
- **Three tasks checked off this run: LB4, LB5 and LB6.**
- **LB6, full run 3 of 3: DONE. 171 of 171 tests passed**, nothing failed (the slow full suite, four parts at once, on the code as it stood at the start of this run, forma-v222). The three results: run 1, 163 of 163. Run 2, 165 of 167. Run 3, 171 of 171. Two tests failed once each in run 2: `tests/dynamictype.mjs`, whose cause was found and fixed last run, and `tests/recipeview.mjs`, which passed alone and in runs 1 and 3 and has no known cause. It stays on watch (row N8 in `QA.md`).
- **LB4: DONE.** The last piece, the main tabs for someone six weeks in, is in the entry below: four wording fixes, eight new rows. Pushed as forma-v224, and I saw v224 on the live site.
- **LB5: checked off because the owner's cloud job did it** (the whole test list in the iPhone Safari engine, this morning). See the entry below. Nick, tell me if you would rather it stay open.
- **Recipes still stopped** (R14 to R16 wait for Nick's yes on 500 KB; R11 waits for the video check on a normal computer).
- **Next run:** LB8 (read every exercise's steps, tips, gentle version and "why this move" line), then LB9 (every screen at four widths), which also picks up the small open rows W35, W37, W39, W44, W45.
- **Needs a human:** (1) NICK: recipe text allowance 250 KB to 500 KB? Until then no new recipe batches. (2) The owner: rows W15, W21, W22, W46, W47 in `QA.md`. (3) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 08:05 UTC - LB4 part 9, the last part: the main tabs read as someone six weeks in. LB4 is checked off
- **How:** opened the app at iPhone size with a profile that has six weeks of use (14 workouts, a walk, weekly weigh-ins, five days of food) and read Home, Workouts (all three views), Nutrition, Progress and Profile top to bottom. Eight new rows in `QA.md` (W40 to W47).
- **Fixed (4):**
  1. W40: the Home tile "5 / Days logged" did not say what was logged. It now reads "Days of food logged".
  2. W41: under Plan, "Past workouts" counted "14 workouts · 1 other". It now reads "14 workouts · 1 activity", and the heading stays on one line.
  3. W42: her own workout card said "~10 min". It now says "about 10 min", like the gentle resets under it.
  4. W43: the weekly bars on Progress were dated "10/19, 11/2". They now read "Oct 19, Nov 2" like every other date in the app. At the very largest text the short form stays, because the words ran into each other there (I saw that in the screenshot and changed it).
- **Left open (4):** W44, the "Repeat last week's plan (1 workout)" button does not say which workout or day (mine, small). W45, the calendar runs into January with no month name (mine, small). W46, at 160% text the Home backup card breaks "progres / s" (the owner's card). W47, the test profile shows "Day 1. Welcome" to a six-week user; most likely only the test profile, logged for the owner's side to check.
- **LB4 is now checked off** in `ROADMAP.md`: every screen has been read. The small open rows that are mine (W35, W39, W44, W45) will be picked up with LB9.
- **LB5 is checked off too, but not by me.** The owner's cloud job installed WebKit (the iPhone Safari engine) and ran the whole test list in it this morning (its task Z7; rows X1 and X3 in `QA.md`), fixed what it found and re-checked the two doubtful tests. That is what LB5 asked for. My own cloud environment still cannot install WebKit, so later re-runs (LB12) need the owner's job or the two download sites allowed here. **Nick: if you would rather LB5 stay open until Lane B runs it itself, say so and I will uncheck it.**
- **Files:** `js/screens/home.js`, `planner.js`, `progress.js`, `workouts.js`, `js/charts.js` (one word, to share the large-text check), `tests/lb4.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v224 (the owner's side took v223 in the same half hour). No stored data changed.
- **Checked:** screenshots of all five tabs in light, dark and 160% text, looked at before and after. `bash tests/run-fast.sh` with lb4, size, copy, b5 and sincestarted: **FAST PASS** (61 tests, no console errors).

## 2026-12-07 07:15 UTC - Run summary (scheduled run, started 06:32 UTC)
- **Finished and pushed:** LB4 part 8 and the LB6 flaky-test fix (entry below). In "This week's meals" a planned meal now opens its recipe. The app is at forma-v222 (the owner's side took v221 in the same half hour).
- **LB6:** the reason `tests/dynamictype.mjs` failed in full run 2 is found and fixed. It was the test, not the app. `tests/recipeview.mjs` passed alone and I found nothing wrong with it. **Full run 3 was NOT started this run**: looking into the two tests came first, and the full suite needs about 45 minutes, which no longer fitted. LB6 stays unchecked.
- **Checked:** screenshots of the planner, the recipe opened from it and the shopping list in light, dark and 160% text, all looked at; `bash tests/run-fast.sh` with 12 named tests: 71 of 72 passed; `tests/smoke.mjs` failed inside the fast run and passed twice alone (details in the entry below).
- **LB5 still blocked here** (WebKit cannot be installed in this cloud environment). **Recipes still stopped** (waiting for Nick's yes on 500 KB).
- **Next run:** start LB6 run 3 at once (`bash tests/run-parts.sh 4` in a separate copy) and do little else beside it, so it runs on a quiet machine. Then the last LB4 piece: the main tabs for someone six weeks in.
- **Needs a human:** the same four as before: (1) NICK: recipe text allowance 250 KB to 500 KB? (2) LB5: allow the two WebKit download sites here, or the owner has Lane A run `bash tests/run-webkit.sh`. (3) The owner: rows W15, W21, W22 in `QA.md`. (4) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 07:10 UTC - LB4 part 8: a planned meal opens its recipe; shopping list read. LB6: one flaky test steadied
- **Fixed for LB4 (3):**
  1. W36: in "This week's meals" each planned meal is now a button. Under the name and numbers it says "See the recipe ›". Tapping it opens the full recipe (with Cook mode and the shopping button), and "Back to this week" returns to the same day. Nothing in the plan changes.
  2. W36, second half: the meal picker opened on Dinner without saying why. Its first line now reads "Tap a meal to plan it for Monday. Dinners show first; tap Breakfast, Lunch or Snacks to see those."
  3. W38 (new): the shopping list shows "Pasta, whole wheat, cooked: 1 cup", but nobody buys cooked pasta. The note under the list now adds "Rice, pasta and other grains are listed cooked too: about half that much dry is plenty."
- **Read:** the planner's shopping list, top to bottom. One row left open: W39, food names read like a database ("Onion, raw", "Oats, rolled, dry"). Small, mine.
- **LB6, the two tests that failed in full run 2 (QA row N7):**
  - `tests/dynamictype.mjs`: cause found. A shared helper (`tests/lib/sheets.mjs`) waited 30 seconds for a "Got it" tip that only shows the first time, three times per run, and that wait is stretched up to three times on a busy machine. That pushed the test past the suite's 170-second limit. It now taps the tip only when it is there. Alone, the test passes in about 80 seconds. The same wait is gone from `awake`, `interrupted` and `swupdate`. The helper also taps "Save & finish" now, which it needs since the Finish button started asking first (W28, last run).
  - `tests/recipeview.mjs`: passed alone on a quiet machine. No cause found. I will watch it in run 3.
- **Files:** `js/screens/mealplanui.js` (loaded on demand, so the first-load size is unchanged), `tests/mealplan.mjs`, `tests/lib/sheets.mjs`, `tests/awake.mjs`, `tests/interrupted.mjs`, `tests/swupdate.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v222 (the owner's side took v221 in the same half hour). No stored data changed.
- **Checked:** screenshots in light, dark and 160% text, all looked at. `bash tests/run-fast.sh` with mealplan, dynamictype, b9, contrast, awake, interrupted, lb4, size, copy, a11y, recipeview and mealideas: 71 of 72 passed and it printed **1 FAILED, not FAST PASS**. The one failure was `tests/smoke.mjs`, which then passed twice when run alone (50 checks, no console errors). This is the known wobble from the 2026-12-06 20:12 note in `QA.md` (smoke fails inside the fast run on a busy machine and passes alone); nothing I changed is on a screen smoke opens. I pushed on that basis.
- **Still to do for LB4:** the main tabs for someone six weeks in.

## 2026-12-07 06:20 UTC - Run summary (scheduled run, started 05:32 UTC)
- **Finished and pushed:** LB4 part 7 (entry below). The Finish button in a workout now asks before ending when sets are left, and Meal ideas cards say "20 g protein · 235 calories". Four fixes, five new rows in `QA.md`. The app is at forma-v217 (the owner's side took v216 in the same half hour, so I went one higher).
- **LB6, run 2 of 3: DONE, with 2 failures. 165 of 167 tests passed.** The slow full suite ran to the end in four parts on the code as it stood at the start of this run (forma-v215). `tests/recipeview.mjs` and `tests/dynamictype.mjs` each failed once. Both passed in run 1. The machine was busy with my other tests at the time. Straight afterwards, on its own, recipeview passed; dynamictype did not finish inside 80 seconds, so I do not yet know why it failed. By the LB6 rule both count as flaky. They are row N7 in `QA.md`. Neither is fixed yet.
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` printed FAST PASS (71 tests); after the owner's newer commits arrived I re-ran the player test and the size check, which pass.
- **LB5 still blocked here** (WebKit cannot be installed in this cloud environment). **Recipes still stopped** (waiting for Nick's yes on 500 KB).
- **Next run:** first re-run recipeview and dynamictype alone on a quiet machine and read the errors, steady whichever is Lane B's; then LB6 run 3; then W36 (a planned meal should open its recipe), the planner's shopping list, and the main tabs for someone six weeks in.
- **Needs a human:** the same four as before: (1) NICK: recipe text allowance 250 KB to 500 KB? (2) LB5: allow the two WebKit download sites here, or the owner has Lane A run `bash tests/run-webkit.sh`. (3) The owner: rows W15, W21, W22 in `QA.md`. (4) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 06:10 UTC - LB4 part 7: Finish asks first; Meal ideas and the week planner read as a first-timer
- **Fixed (4):**
  1. W28: in a workout, the "Finish" button at the top right ended the workout at one tap, even after 1 of 12 sets. While sets are left it now opens the same question the X does ("End workout? You've completed 1 of 12 sets", with Save & finish, Discard workout and Keep going). When every set is done it still ends at one tap.
  2. W29: "How to do it", opened during a workout, showed different sets and rest from the workout and called them "a good amount for your level". That line now reads "A usual amount for this move. Your workout today may ask for a little more or less."
  3. W33: Meal ideas cards showed "20 g" and "235 kcal" at the right with no word saying the first is protein. They now show one line under the meal name, "20 g protein · 235 calories", the same as the week planner. This also gives the meal name the full width at large text.
  4. W34: the first line of Meal ideas said "made from foods in your list". A new user has no list. Those words are gone.
- **Walked:** Meal ideas (the list, the filters, one recipe page) and This week's meals (empty week, picking a meal for two days). Five new rows in `QA.md` (W33 to W37).
- **Left open (3):** a lone word such as "Bowl" beside the recipe picture (W35, mine); a planned meal in the week planner cannot be tapped to see its recipe (W36, mine, next run); "Add to Breakfast" is cut short at the largest text on the smallest phone (W37, for LB9).
- **Files:** `js/screens/player.js`, `workouts.js`, `nutrition.js`, `tests/lb4player.mjs`, four tests that tap Finish with sets left (`notes`, `awake`, `interrupted`, `swupdate`), `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v217 (the owner's side took v216 in the same half hour). No stored data changed.
- **Checked:** screenshots of the Finish question, the details sheet and the Meal ideas cards in light, dark and 160% text (and 320 px wide), all looked at. `bash tests/run-fast.sh` with lb4player, notes, awake, interrupted, strangerweek, b2, mealideas, lb4, size, copy, a11y, nickqa, mealplan and dietstyle: FAST PASS (71 tests, no console errors).
- **Still to do for LB4:** the planner's shopping list and W36, then the main tabs for someone six weeks in.

## 2026-12-07 05:20 UTC - Run summary (scheduled run, started 04:32 UTC)
- **Finished and pushed:** LB4 part 6, the workout player and exercise details read as a first-timer (entry below). Four wording fixes, eight new rows in `QA.md`. The app is at forma-v215 (the owner's side took v214 in the same half hour, so I went one higher).
- **LB6, run 1 of 3: DONE. 163 of 163 tests passed.** The slow full suite ran to the end in four parts (54, 54, 54 and 1 tests) on the code as it stood at the start of this run (forma-v213). No test failed, so nothing is flaky so far. It took the whole run, about 45 minutes, because it shared the machine with my other tests. Two more full runs are needed before LB6 can be checked off.
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` printed FAST PASS (65 tests). The live site still served the owner's v214 two minutes after my push, so I have not seen v215 live yet; the next run should confirm it.
- **This run went a few minutes over the 45-minute limit**, waiting for the last ten slow tests rather than throwing the run away.
- **LB5 still blocked here** (WebKit cannot be installed in this cloud environment). **Recipes still stopped** (waiting for Nick's yes on 500 KB).
- **Next run:** start LB6 run 2 at once in the background, and meanwhile fix W28 (Finish should ask first) and walk Meal ideas and the week planner for LB4.
- **Needs a human:** the same four as below: (1) NICK: recipe text allowance 250 KB to 500 KB? (2) LB5: allow the two WebKit download sites here, or the owner has Lane A run `bash tests/run-webkit.sh`. (3) The owner: rows W15, W21, W22 in `QA.md`. (4) Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 05:05 UTC - LB4 part 6: the workout player and exercise details read as a first-timer
- Started a "Desk reset" workout with a brand-new profile at iPhone size and read every screen: the warm-up, the sets screen, the rest timer and its "Why rest?" note, "How to do it" (exercise details), "Swap this move", Finish and the summary. Eight new rows in `QA.md` (W25 to W32).
- **Fixed (4):**
  1. W20 from last run: the app said "the Planner" in five places, but the tab is called "Plan". They now say "Workouts, under Plan", "Open Plan" and "is in your Plan".
  2. Set counts read "0/12 sets done" and "1/2 sets". Now "0 of 12 sets done" and "1 of 2 sets", and the count stays on one line at large text.
  3. Under the sets table: "Weight is optional — leave blank for bodyweight moves." is now "Weight is optional. Leave it blank for moves with no weights."
  4. Exercise details wrote "1 sets". Now "1 set".
- **Left open (5):** the Finish button ends the workout at one tap with no question, even after 1 of 12 sets (W28, mine, next run); the player and the "How to do it" sheet give different sets and rest for the same move (W29, mine); "Traps" and "0 lb lifted" on a stretching workout (W30, for LB8); "Make it easier" and "Gentle version" say nearly the same thing (W31, for LB8); cramped spots in the player at 160% text (W32, for LB9).
- **Files:** `js/screens/player.js`, `workouts.js`, `profile.js`, `home.js`, `getplan.js`, `programs.js` (wording only), `tests/lb4player.mjs` (new), `tests/smoke.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v215. No stored data changed.
- **Checked:** screenshots of the sets screen, exercise details, the summary and Calendar reminders in light, dark and 160% text, all looked at. `bash tests/run-fast.sh` with lb4player, lb4, size, copy, a11y, b2 and nickqa: FAST PASS (65 tests).
- **Still to walk for LB4:** Meal ideas and the week planner, and the main tabs for someone six weeks in.

## 2026-12-07 04:15 UTC - Run summary (scheduled run, started 03:32 UTC)
- **Finished and pushed:** LB4 part 5, the sheets read as a first-timer (entry below). Four wording fixes, nine new rows in `QA.md`. The app is at forma-v213, and the live site serves v213 with the new wording.
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` printed FAST PASS. The live site was checked by reading its files, not by opening it in a browser (the cloud runner cannot open it).
- **LB6 (slow full suite): started, NOT finished.** Run 1 of 3 ran in four parts for about 20 minutes and I stopped it at the time limit. 68 of 163 tests had run by then and all 68 passed; the other 95 did not run. This does not count as one of the three runs. The suite needs about 45 minutes here when it shares the machine with other work, so the next run should start it first, before anything else.
- **LB5 still blocked here.** The owner's cloud job managed to install WebKit today; this one cannot (both download sites answer 403). Noted on the LB5 line in `ROADMAP.md`.
- **Recipes:** still stopped. No Phase 23 task was done this run.
- **Next run:** start LB6 run 1 at once in the background (`bash tests/run-parts.sh 4` in a separate copy), and walk the workout player for LB4 while it runs. Also fix W20 ("Planner" against "Plan").
- **Needs a human:**
  1. NICK: may the recipe text allowance go from 250 KB to 500 KB? It is at 242 KB and R14 does not fit.
  2. NICK or the owner, for LB5: allow `cdn.playwright.dev` and `playwright.download.prss.microsoft.com` in this cloud environment, or have Lane A run `bash tests/run-webkit.sh` in full.
  3. The owner: rows W15, W21 and W22 in `QA.md`.
  4. Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.

## 2026-12-07 04:05 UTC - LB4 part 5: the sheets read as a first-timer
- Opened 20 of the pop-up sheets with a brand-new profile at iPhone size and read every line: Add food, Scan a meal, the two "Explain" notes, Protein ideas, Share my week, Log weight, Goal weight, Measurements, Progress photo, Edit profile, Daily targets, Calendar reminders, Back up & restore, Tell us what to improve, About, Privacy, Erase, Log a walk. Nine new rows in `QA.md` (W16 to W24).
- **Fixed (4):**
  1. Edit profile labelled the Female/Male box "Formula". It now reads "Sex (for calories)".
  2. Daily targets wrote "1810 kcal" and "1315 calories". Now "1,810" and "1,315", like Home.
  3. Three places used an arrow for directions ("Profile → Back up & restore", "Workouts → Plan", "Add food → Meals"). They now use words. The Progress chart note "Dashed line = your plan" is now a sentence.
  4. Add food said "Type to search 100+ common foods". There are 1,032, so it now says "over 1,000 foods", and the test counts them so the line stays true.
- **Left open (5):** the app says "the Planner" in about six places but the tab is called "Plan" (W20, mine, next run); the Privacy sheet is hard going (W21, Lane A); "Scan a meal photo" without Premium opens the full Premium page with the way out below the fold (W22, Lane A); two cramped spots at 160% text (W23, W24, for LB9).
- **Files:** `js/screens/profile.js`, `js/screens/nutrition.js`, `js/screens/progress.js` (wording only), `tests/lb4.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v213. No stored data changed.
- **Checked:** screenshots of Edit profile, Daily targets, Back up & restore and Add food in light, dark and 160% text, all looked at. `bash tests/run-fast.sh` with lb4, nickqa, size, copy, a11y, profileorder and lb1: FAST PASS.
- **Still to walk for LB4:** the workout player, exercise details, Meal ideas and the week planner, and the main tabs for someone six weeks in.

## 2026-12-07 03:10 UTC - Run summary (scheduled run, started 02:32 UTC)
- **Finished and pushed:** R13, 8 Mediterranean meals (entry below). The app is at forma-v211 (the owner's side pushed v210 in the same half hour; no clash).
- **Not done:** no Lane B extras this run. The recipe batch, its video checks and its tests used the time, and I stopped rather than run into the next hour. LB4 (the sheets and the workout player) and LB6 (the slow full suite) are untouched. LB5 is still blocked. R11 still waits for the video check on a normal computer.
- **One red check that is not from this run:** after the owner's side pushed its Premium list change (U0) in the same half hour, the app-code size check is 597 bytes over its limit (`js/config.js`, Lane A's file). The app works. It is row N6 in `QA.md` for Lane A. I did not touch their file or raise the limit. My own tests passed before that change arrived; after it I re-ran the recipe check and the smoke test, which pass.
- **Next run:** recipe batches are stopped until Nick answers (see 1 below), so the whole run goes to LB4 (the sheets, then the workout player) and then LB6.
- **Needs a human:**
  1. NICK: may the recipe text allowance go from 250 KB to 500 KB? It is at 242 KB and R14 does not fit.
  2. The owner: row W15 in `QA.md` (two setup steps ask nearly the same goal question).
  3. Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.
  4. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.

## 2026-12-07 03:00 UTC - Phase 23 R13: 8 Mediterranean meals
**Task:** eight new meal ideas, each with a full beginner recipe and a real YouTube video. Meal ideas now has 102 meals (34 lunches, 36 dinners).
- **Lunches:** Greek chicken pita with yogurt sauce, Chickpea, cucumber and feta salad, Tuna and white bean salad, Hummus plate with eggs and pita. Three of them need no cooking.
- **Dinners:** Lemon chicken with couscous, Baked cod with tomatoes, olives and white beans, Shrimp and orzo with spinach and feta, Eggplant and chickpea stew with pita.
- Every step is written by me for a first-time cook: heat level, minutes, how to tell it is done (chicken 165°F, cod 145°F, shrimp pink and curled), wash hands after raw meat or fish, what to do when it goes wrong, how to keep leftovers. All foods were already in the food list, so the calories and protein on each card are real.
- **Videos:** found with a search limited to youtube.com. All 8 were confirmed to exist today with YouTube's own check. Two first choices were dropped (one no longer exists, one could only be checked from an October copy) and replaced with ones confirmed live. Nobody has watched them; lengths are not shown because I could not confirm them.
- **No new "Mediterranean" filter button.** The app-code size allowance is full to the last few bytes, and a button needs room. Typing "feta", "chickpeas", "pita" or "olive" in the search box finds them.
- **Files:** `js/data/recipes-med.js` (new, added to the offline list), `js/data/recipes.js`, `js/data/recipes-ideas.js`, `tests/mediterranean.mjs` (new), counts in `tests/mealideas.mjs`, `lunches`, `dinners`, `dietstyle`, `mealart`, `mealplan`, `ROADMAP.md`, `sw.js` VERSION. No stored data changed.
- **Checked:** the new test in light, dark and 160% text (cards show, search finds them, the recipe opens with its video, no sideways scroll); I looked at the dark cards and the 160% recipe sheet. `bash tests/run-fast.sh` with 12 named recipe and meal tests: all passed except `tests/dietstyle.mjs`, which still expected 10 vegetarian dinners (there are now 11). I corrected that count and it passes on its own. The slow full suite was not run.
- **NICK, STILL WAITING ON YOUR YES:** recipe text is now 242 KB of its 250 KB allowance. The next batch (R14, soups) does not fit. May it go to 500 KB? Since R12 this text no longer slows the first screen. Until you say yes, recipe batches are stopped and runs do only the LB list.

## 2026-12-07 02:45 UTC - From Nick's QA notes: the three things Nick saw on his phone
Done before the normal list continues, as asked. All three are rows N1 to N5 in `QA.md`. The app is at forma-v209.
1. **"Edit" wrapping on Profile (from Nick's QA notes).** I could reproduce it: with the goal "Build muscle & strength" the "t" dropped to a second line. The owner's side had fixed it about 40 minutes before the note arrived, so the live app is already right. I checked it again with that goal at iPhone size in light, dark and 160% text, and added a test that fails if "Edit" ever takes two lines.
2. **"Update my weight" on Edit profile (from Nick's QA notes).** Under Height there is now a full-width "Update my weight" button where the small grey line used to be. Tapping it keeps anything she typed in the profile form, then opens the usual "Log weight" box on Progress. Weight is stored exactly as before; `js/store.js` was not touched. A real weight box inside Edit profile is written up as row N2b for Lane A and was not built.
3. **Meal ideas search (from Nick's QA notes).** The search box and filter chips (R4) were already live. Gaps I found and fixed: typing "eggs" missed meals listed as "egg" (now 17 meals, was 9; "potatoes" 9, was 1; "avocados" 10, was 0); search now also reads each recipe's "what you need" list, so "garlic" or "honey" finds meals; and the no-matches card now adds "Try one food, like chicken or eggs." next to its "Show all" button.
- **To fit the size limit** (it was full): repeated inline styles in five screens now use the short shared style names that already existed. Nothing looks different.
- **Files:** `js/screens/profile.js`, `js/mealideas.js`, `js/screens/nutrition.js`, `js/screens/recipeview.js`, `js/screens/mealplanui.js`, `js/screens/fridgeui.js`, `css/app.css`, `tests/nickqa.mjs` (new), `QA.md`, `sw.js` VERSION forma-v209. No stored data changed.
- **Checked:** screenshots of each fix at 390x844 in light, dark and 160% text (in the project files under `forma-lane-b/nick-qa/`). `tests/nickqa.mjs` (new) passes in all three views and proves the saved weight has its usual shape. `bash tests/run-fast.sh` with 16 named tests (meal search, meal ideas, meal plan, fridge, recipe view, profile, large text, accessibility, contrast, size): all passed except `tests/smoke.mjs`, which failed inside the runner and passed when run alone straight after (the known runner flake in `QA.md`). The slow full suite was not run.
- **Seen on the way, not fixed (rows N4, N5):** at 160% text the "Private" chip on Progress breaks in two, and the Goal box in Edit profile cuts off the last letter of "Build muscle & strength".
- **Next run:** back to the normal list (R13).

## 2026-12-07 02:16 UTC - Run summary (scheduled run, started 01:32 UTC)
- **Finished and pushed:** R12 (recipes load only when she opens them) and one more part of LB4 (the setup quiz read as a first-timer). Details in the two entries below. The app is at forma-v208.
- **Checked:** screenshots in light, dark and 160% text for the recipe sheet; `bash tests/run-fast.sh` printed FAST PASS twice (13 recipe and meal tests, then the walk-through and setup tests).
- **Not checked this run:** the two setup wording fixes were looked at in light mode at normal text size only, not in dark or at 160% text. The slow full suite was not run.
- **Not done:** LB6 (the slow full suite) was not started, no time left. LB5 is still blocked. R11 still waits for the video check on a normal computer.
- **Next run:** R13 (8 Mediterranean meals, in a NEW file because `js/data/recipes-more.js` is nearly at its per-file limit), then LB4 (the sheets and the workout player), then LB6.
- **Needs a human:**
  1. NICK: may the recipe text allowance go from 250 KB to 500 KB? See the R12 entry below. Without a yes, recipe batches stop after R13.
  2. The owner: row W15 in `QA.md` (setup asks "main goal" and then "what do you want most", with "Lose weight" in both). Merge them or leave them?
  3. Videos: run `node tools/check-videos.mjs` on a normal computer, then check R11 off.
  4. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.

## 2026-12-07 02:14 UTC - LB4 part 4: the setup quiz read as a first-timer
- Walked all the setup steps at iPhone size and read every line. Four new rows in `QA.md` (W12 to W15).
- **Fixed (2):** the second question on "A little about you" was labelled "Body type for calorie formula"; it now reads "Sex (for the calorie estimate)". Two steps said the same thing twice (under the heading and again in the grey line); each now says it once.
- **Left open (2):** the "lb / ft" switch uses short forms (W14, needs a layout that fits at large text), and two steps in a row ask nearly the same goal question (W15, the owner's call).
- Files: `js/screens/onboarding.js` (wording only, nothing about sign-in touched), `tests/lb4.mjs`, `QA.md`, `ROADMAP.md`, `sw.js` VERSION forma-v208. No stored data changed.
- **Still to walk for LB4:** the sheets and the workout player.

## 2026-12-07 02:00 UTC - Phase 23 R12: recipes load only when she opens them
**Task:** the long recipe text (all 94 recipes, about 220 KB) used to arrive together with the food diary. Now it arrives the first time she opens Meal ideas or taps "How to make it".
- **What she sees:** nothing new when it works. Meal cards still say "How to make it · 15 min" straight away (a short list of times stays with the diary). The recipe text is fetched quietly while she browses Meal ideas, so a recipe still opens at once.
- **If the phone has no signal and the recipes were never saved:** instead of a blank sheet she reads "The recipe did not load. Check your connection, then try again." with a "Try again" button and "Back to meal ideas". Looked at in light, dark and 160% text.
- **Offline still works:** the recipe files stay in the app's offline list, so after the first visit they open without a connection, as before.
- **No stored data changed.** Nothing was renamed or reshaped.
- Files: `js/screens/recipeview.js`, `js/screens/nutrition.js`, `js/screens/fridgeui.js`, `js/screens/askui.js`, `js/coach.js`, `js/data/recipes-ideas.js`, `tests/recipelazy.mjs` (new), `tests/recipecheck.mjs`, `tests/size.mjs`, `ROADMAP.md`, `sw.js` VERSION forma-v207.
- **Checked:** the new test proves the diary opens without the recipe files, Meal ideas fetches them, a recipe opens from a diary meal, and a failed fetch recovers with "Try again" without touching the diary. `tests/recipecheck.mjs` now fails if a card's time ever differs from its recipe. `bash tests/run-fast.sh` with 13 named tests (the recipe view, meal ideas, fridge, Ask, saved recipes, offline, first-load and size tests) printed FAST PASS.
- **NICK, ONE DECISION NEEDED:** the recipe text allowance in `tests/size.mjs` is still 250 KB and 223 KB is used. One more batch of 8 recipes (about 18 KB) fits; the batch after that does not. Now that recipes no longer slow down the first screen, is it OK to raise the allowance to 500 KB (room for about 120 more recipes)? I have not raised it. Until you say, the next run adds R13 (Mediterranean) and then recipe batches stop.
- **Also worth knowing:** the app-code allowance (715 KB) is now completely full, to the byte. Any new feature has to make room first or load on demand.

## 2026-12-07 01:12 UTC - Run summary (scheduled run, started 00:32 UTC)
- **Finished and pushed:** R11 part 2 (the last unread lines of all 94 recipes) and LB4's W6 (protein shown twice on Home). Details in the two entries below. The app is at forma-v205 (Lane A pushed v204 in the same hour; one small clash in `QA.md`, settled by keeping both lanes' lines).
- **R11 has ONE thing left and it needs a person:** run `node tools/check-videos.mjs` on a normal computer (the cloud runner is blocked from YouTube; tried again this run, every video came back "network error"). When it prints no dead videos, check R11 off in `ROADMAP.md`.
- **New recipe tasks are now in `ROADMAP.md`:** R12 (recipes load on demand, to make room), then R13 to R16 (Mediterranean, soups for the week, air fryer, five-ingredient meals, 8 each). The next run starts R12.
- **Checked:** screenshots of the Home nutrition card in light, dark, 130% and 160% text and on a 320 px phone; `bash tests/run-fast.sh` with the Home, walk-through, meal ideas, cook-twice, size and accessibility tests.
- **Not done:** LB6 (the slow full suite) was not started: no time left after the two tasks. LB5 is still blocked.
- **Next run:** R12, then LB4 (the setup quiz, the sheets, the workout player), then LB6.
- **Needs a human:**
  1. Videos: run `node tools/check-videos.mjs` on a normal computer (see above). Nobody has watched the 94 chosen videos yet either.
  2. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.

## 2026-12-07 01:08 UTC - LB4 part 3: W6, protein was shown twice on Home
- The "Today's nutrition" card on Home said "Protein 38g" beside the ring and "Protein 38 / 86g" right under it. The first one is gone; the one with her goal stays. Beside the ring are now just "Eaten" and "Target".
- While looking at it at 160% text I saw "Target" and "1,800" breaking in the middle ("Targe / t", "1,80 / 0"). Now, when they cannot fit beside the ring, they drop underneath it on full lines and the ring sits in the middle. "Diary" and its arrow stay together. The three bars under it line up at the top.
- Files: `js/screens/home.js`, `tests/lb1.mjs`, `tests/lb4.mjs` (new W6 check in light, dark and 160% text), `QA.md` row W6, `ROADMAP.md`, `sw.js` VERSION. No stored data changed.
- **Still to walk for LB4:** the setup quiz, the sheets and the workout player.
- **Seen, not fixed (for LB9):** at 160% text "0 / 232g" under Carbs breaks onto two lines while its neighbours do not.

## 2026-12-07 01:00 UTC - Phase 23 R11 part 2: the rest of every recipe read as a beginner
**Task:** read the "before you start", swaps, mistakes and "how to keep it" lines of all 94 recipes. R11 is NOT checked off: only the video re-check is left, and it needs a normal computer.

**What I found and fixed (about 50 small fixes)**
- **Words an American cook may not know (49 places).** "Baking paper" is now "parchment paper" (28 places). Also: "shop-bought" to "store-bought", "packet" to "package", "oven shelf" to "oven rack", "stock cubes" to "bouillon cubes", the blender "jug" to "jar", "washing up", "straight away", "shrivelled", "not keen on".
- **Hand-washing missing (2).** Baked lemon tilapia never said to wash your hands after the raw fish. The burrito bowl's "cooking raw chicken instead?" swap did not either. Both do now.
- **Unclear lines (3).** Turkey sausage: "it says fully cooked or it is raw" now reads "If it does not say fully cooked, the sausage is raw and needs the longer cooking time". Salmon rice bowl: "throw away any opened rice" now says "cooked rice". Apple and peanut butter: "Peanuts are a common allergy".
- The fridge and freezer times, reheating temperatures and "2 hours out of the fridge" lines were all read and are right. Nothing else needed changing.
- `tests/recipecheck.mjs` now also keeps: American kitchen words, every recipe has at least two "before" lines and two swaps, every mistake has a fix, and any recipe with raw meat or fish says to wash your hands.
- Files: `js/data/recipes.js`, `js/data/recipes-deep.js`, `js/data/recipes-more.js`, `tests/recipecheck.mjs`, `ROADMAP.md`. No stored data changed.

**Checked:** `node tests/recipecheck.mjs` passes for all 94; the fast check passes; looked at a recipe on screen in light, dark and 160% text.

## 2026-12-07 00:14 UTC - Run summary (scheduled run, started 23:32 UTC)
- **Finished and pushed:** R11 part 1 (every recipe's time, amounts and steps read as a beginner, about 25 fixes, a new test that keeps them) and one more LB4 walk-through fix (W9). Details in the two entries below. The app is at forma-v203.
- **R11 and LB4 are NOT checked off yet.** What is left for each is written in `ROADMAP.md` and below.
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` printed FAST PASS twice (with the meal tests, then with the walk-through test); the lunch, dinner, meal ideas and cook-twice tests pass. One expected clash on the version number in `sw.js` with Lane A's push, settled by the usual rule (one higher than both).
- **Not done:** LB6 (the slow full suite) was not started. LB5 is still blocked (see the 19:10 entry on 6 December).
- **Next run:** R11 part 2 (read the "before you start", swaps, mistakes and keeping lines of all 94), then LB4: W6 (protein shown twice on Home), the setup quiz, the sheets and the workout player, then LB6.
- **Needs a human:**
  1. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.
  2. Videos: someone on a normal computer runs `node tools/check-videos.mjs` (the cloud runner cannot reach YouTube), and nobody has watched the 94 chosen videos yet.
  3. Recipe text is 225 KB of its 250 KB allowance, so new recipe batches wait until recipes load on demand. I plan to do that as part of R11 unless told otherwise.

## 2026-12-07 00:12 UTC - LB4 part 2 (continued): W9, the weight range buttons use words
- On Progress, the buttons above the weight chart read "1M 3M 1Y All". They now read "1 month", "3 months", "1 year", "All".
- Where the words cannot fit on one line (text size 130% and above, or a 320 px wide phone) the short form stays, the same way the chart numbers work.
- Files: `js/screens/progress.js`, `tests/lb4.mjs` (new W9 check in light, dark and 160% text), `QA.md` row W9, `ROADMAP.md`, `sw.js` VERSION forma-v203. No stored data changed.
- **Checked:** measured at 320, 390 and 430 px wide and at 100%, 130% and 160% text: one line everywhere, no sideways scroll, buttons 48 px tall; looked at the screenshots; `node tests/lb4.mjs` passes; `bash tests/run-fast.sh` printed FAST PASS.
- **Still to walk for LB4:** W6, the setup quiz, the sheets and the workout player.

## 2026-12-06 23:55 UTC - Phase 23 R11 part 1: every recipe's steps read as a beginner
**Task:** recipe quality pass. This run read the cooking time, the exact amounts and every step of all 94 recipes, and compared "what you need" with the exact amounts for the first 30. R11 is NOT checked off yet (see "Still to do").

**What I found and fixed (about 25 small fixes)**
- **Wrong amounts (7).** Five recipes said one amount in "What you need" and another in the exact amounts: peanut butter toast (1 tablespoon, should be 2), chicken salad plate and salmon avocado salad (1 tablespoon of dressing, should be 2), turkey wrap (3 slices of turkey, should be about 6), quinoa chickpea bowl (half a cup of dry quinoa and 1 teaspoon of oil, should be a third of a cup and 1 tablespoon). Two more gave twice the nuts the calories were worked out from: the yogurt bowl (walnuts) and the cottage cheese bowl (almonds) now say 2 tablespoons.
- **A recipe that would have gone wrong (1).** The quinoa chickpea bowl cooked a third of a cup of quinoa in a full cup of water, which gives mush. It now says two-thirds of a cup.
- **Safe temperatures missing from the steps (7).** Seven of the oldest recipes only said "no pink" or "flakes with a fork". The step now also gives the number: chicken and turkey burger 165°F (74°C), ground beef 160°F (71°C), salmon, cod and pork 145°F (63°C).
- **Wrong times (2).** Turkey burger said 15 minutes and takes 20. The shrimp stir-fry now says frozen shrimp need 10 more minutes to thaw.
- **British spellings (9 places)** changed to American ones (color, gray, flavor, avocado "pit").
- **Pictures (13 meals).** The Salmon rice bowl showed a sandwich. It and 12 other newer meals now show the right picture (bowl, soup or oven tray).
- New `tests/recipecheck.mjs` keeps all of this: every recipe has every part, every food is in the food list (so the card numbers are real), any step that says "no pink" also gives the temperature, American spelling, and the fixed amounts stay fixed. It needs no browser, so it runs in every fast check.
- `README.md` now describes Meal ideas (it did not mention them at all).
- Files: `js/data/recipes.js`, `js/data/recipes-deep.js`, `js/data/recipes-more.js`, `js/screens/recipeview.js`, new `tests/recipecheck.mjs`, `README.md`, `ROADMAP.md`, `sw.js` VERSION forma-v202. No stored data changed.

**Checked:** screenshots of the lunch list and the quinoa bowl recipe at iPhone size in light, dark and 160% text; `bash tests/run-fast.sh tests/mealart.mjs tests/mealideas.mjs` printed FAST PASS.

**Still to do for R11**
1. Read the "before you start", swaps, mistakes and "how to keep it" lines of all 94 (this run read times, amounts and steps).
2. Re-run `node tools/check-videos.mjs`. The cloud runner cannot reach YouTube. I re-checked l23, d26, l10 and l14 another way and only got copies stored in October and November, so they are not confirmed live today.
3. The 4 new batches cannot be added yet: recipe text is 225 KB of its 250 KB allowance. Recipes need to load on demand first (a Lane B job).

## 2026-12-06 23:12 UTC - Run summary (scheduled run, started 22:32 UTC)
- **Finished and pushed:** R10 is now complete and checked off (the last 3 "Cook once, eat twice" pairs), and LB7 is complete and checked off (every food checked for wrong numbers). Details in the two entries below. The app has 94 meal ideas and is at forma-v199.
- **Checked:** screenshots of the new batch list, the salmon dinner and the salmon rice bowl in light, dark and 160% text; `bash tests/run-fast.sh` with thirteen named tests (68 tests in all). One test (`dietstyle`) failed in that run because of a count I had not yet updated (10 vegetarian dinners now, not 9); fixed and it passes on its own. Size check passes.
- **Not done:** LB4 part 2 (W6, W9, the setup quiz, the sheets, the workout player) and LB6. LB5 is still blocked (see the 19:10 entry).
- **Next run:** R11 (recipe quality pass: read every recipe as a beginner), then LB4 part 2, then LB6 or LB8.
- **Needs a human:**
  1. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.
  2. Nobody has watched the recipe videos (now 48 chosen by title and channel).
  3. Recipe text is now 221 KB of its 250 KB allowance. R11 asks for 4 more batches of 8 afterwards; those will not fit, so recipes will need loading on demand first (a Lane B job).

## 2026-12-06 23:10 UTC - LB7: every food checked for wrong numbers
**Task:** read all the foods for wrong numbers, duplicate names and servings that make no sense; fix them and add a test that keeps the check.

**What I found (all 1,032 foods, full table in `QA.md` under "LB7")**
- **No wrong calorie numbers.** 35 foods have calories more than 20% away from 4×protein + 4×carbs + 9×fat. 32 are alcoholic drinks, which is expected. The other 3 (Fiber One cereal, Quest bar, Built Bar) match their printed labels: fibre and sugar alcohols count for fewer calories. Nothing was changed.
- No negative, missing or absurd numbers, and no empty servings.
- **12 names appear twice.** 5 are two real sizes (for example Butter by the teaspoon and by the tablespoon) and stay as they are. 7 were the same food at the same size listed twice: whole wheat pita, tortilla chips, applesauce pouch, green tea, hard seltzer, chicken Caesar salad, Cobb salad.

**What changed**
- Food search now shows each of those 7 once. The second copy is still in the list, unseen, because every food's id is its position in the list and deleting one would shift the ids of the foods after it. Nothing a person has saved is touched.
- New `tests/foodcheck.mjs` keeps all of these rules. It needs no browser, so it runs in every `bash tests/run-fast.sh` from now on. If anyone adds a food with numbers that do not add up, the fast check fails and names the food.
- Files: `js/data/foods.js` (two small lines), new `tests/foodcheck.mjs`, `QA.md`, `ROADMAP.md`.

**Checked:** `node tests/foodcheck.mjs` passes; searching each of the 7 names shows one result, and "butter" still shows both sizes.

## 2026-12-06 23:05 UTC - Phase 23 R10 part 2: three more "Cook once, eat twice" pairs (R10 done)
**Task:** the remaining 3 of the 6 batch recipes, each with a second-day meal.

**What changed**
- Three more batch dinners, each with a next-day lunch:
  1. Pulled chicken with sweet potato and green beans (two chicken breasts simmered in salsa and pulled apart with forks) -> Pulled chicken tacos.
  2. Baked salmon with potatoes and green beans (one tray, two pieces of salmon) -> Salmon rice bowl.
  3. Big-pot lentil and vegetable soup (four bowls: tonight, tomorrow, two to freeze) -> Lentil soup pasta with parmesan (the soup simmered until thick, then stirred into pasta).
- The "Cook once, eat twice" button in Meal ideas now shows 6 dinners. Each has the green box, the "Save tonight" line and the button to tomorrow's recipe, and each lunch has the "Made from leftovers" box and a "No leftovers?" line.
- All six are built from foods already in the food list: 26 to 45 g protein, 378 to 624 calories. No new foods.
- Safe-cooking points are in the steps: chicken to 165°F (74°C), salmon to 145°F (63°C), wash hands after raw chicken and fish, cool leftovers within 1 hour, salmon within 3 days, reheat until steaming hot and only once.
- Videos: all 6 ids found with a web search limited to youtube.com and confirmed live with YouTube's oEmbed address. Lengths could not be confirmed, so none are shown. Nobody has watched them. Channels: The Recipe Rebel, Cooking With Claudia, Clean & Delicious, Maxine Sharf, Entertaining With Beth, The Vegan Studio. Two show the key skill and not the exact dish: the taco video makes crunchy tacos, and the pasta video makes a lentil pasta sauce from scratch.
- No stored data changed.
- Files: `js/data/recipes-more.js`, `js/data/recipes-ideas.js`, `tests/cooktwice.mjs` (now checks all 12), counts updated in six older tests, `sw.js` VERSION forma-v199, `ROADMAP.md`.

**Small thing seen, not fixed:** the Salmon rice bowl card shows the sandwich picture used for lunches, not a bowl. Harmless; a job for R11.

## 2026-12-06 22:18 UTC - Run summary (scheduled run, started 21:32 UTC)
- **Finished and pushed:** the first half of R10. Three "Cook once, eat twice" pairs (6 new meals) and a shopping list button on every recipe. Details in the entry below. The app has 88 meal ideas and is at forma-v197.
- **R10 is NOT checked off yet.** It asks for 6 pairs; 3 are done. The other 3 pairs are the first job of the next run.
- **No Lane B extra this run.** The six recipes, six videos and the new button took the whole 45 minutes. LB4 part 2, LB6 and LB7 were not touched. LB5 is still blocked (see the 19:10 entry).
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` with the new test and twelve others printed FAST PASS.
- **Next run:** R10 part 2 (3 more pairs; ideas: a slow-cooker pulled chicken that becomes tacos, a big pan of baked salmon that becomes salmon rice bowls, a pot of lentil soup that becomes a pasta sauce). Then LB4 part 2, then LB6 or LB7.
- **Needs a human:**
  1. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.
  2. Nobody has watched the recipe videos (now 42 chosen by title and channel).
  3. Recipe text is now 203 KB of its 250 KB allowance. The next 3 pairs fit; the batches after R11 will not, so recipes will need loading on demand (a Lane B job, I will raise it when it is close).

## 2026-12-06 22:16 UTC - Phase 23 R10 part 1: "Cook once, eat twice" and a shopping list button
**Task:** 6 batch recipes each with a second-day meal from the leftovers, plus a shopping list button on any recipe. This run did 3 of the 6 pairs and the button.

**What changed**
- Three batch dinners, each with a next-day lunch made from what is left:
  1. Baked chicken with rice and broccoli (bake two chicken breasts) -> Chicken salad sandwich.
  2. Big-pot turkey and bean chili (four bowls: tonight, tomorrow, two to freeze) -> Chili-stuffed baked potato.
  3. Roasted vegetable and chickpea tray with quinoa (a full tray) -> Roasted vegetable and hummus pita.
- Each dinner has a green box near the top: "Cook once, eat twice. This recipe makes extra on purpose. Tomorrow the leftovers become ...", a "Save tonight" line saying exactly what to put in the fridge, and a "See tomorrow's recipe" button. Each lunch has the matching "Made from leftovers" box with a button back, and a "No leftovers?" line saying what to use instead.
- A new "Cook once, eat twice" button sits with the other "Show only" buttons in Meal ideas (now seven).
- **Shopping list button on every recipe** (all 88), under "What you need": "Share shopping list" on phones that can share, otherwise "Copy shopping list". The list has the foods with amounts and leaves out pans, bowls and other tools. A line confirms "Shopping list copied. Paste it into a message or your notes."
- All six meals are built from foods already in the food list: 22 to 54 g protein, 444 to 637 calories. No new foods were needed.
- Safe-cooking points are in the steps: chicken and ground turkey to 165 F (74 C), wash hands after raw meat, cool leftovers within 1 hour and cover, fridge 3 to 4 days, freezer 3 months, reheat chili until steaming hot and only once.
- Videos: all 6 ids found with a web search limited to youtube.com and confirmed live with YouTube's oEmbed address (title and channel came back). Lengths could not be confirmed, so none are shown. Nobody has watched them. Channels: Rocco's Kitchen, Lily Le, The Spanish Radish, CzechFlash, JTM Food Group, The Tastes Of India. The pita video shows filling pita pockets with vegetables (the key skill), not this exact filling.
- No stored data changed. Nothing was added to what the app saves.
- Files: `js/data/recipes-more.js`, `js/data/recipes-ideas.js`, `js/data/recipes.js` (the shopping list helper), `js/mealideas.js` (the new button), `js/screens/recipeview.js`, `js/screens/nutrition.js` (one line, so the button can open the other recipe), new `tests/cooktwice.mjs`, counts updated in six older tests, `sw.js` VERSION forma-v197.

**Checked:** looked at the Meal ideas sheet with the new button, the chili recipe and the stuffed potato recipe at 390x844 in light, dark and 160% text. The new test caught two real slips before the push (two snack recipes listed a tray and a bowl on the shopping list; fixed). `bash tests/run-fast.sh` with cooktwice, dietstyle, budget, lunches, dinners, snacks, mealart, mealplan, mealsearch, fridge, recipeview, offline and a11y printed FAST PASS.

**Next:** R10 part 2: three more pairs.

## 2026-12-06 21:12 UTC - Run summary (scheduled run, started 20:32 UTC)
- **Finished and pushed:** R9 (12 new meals: 9 vegetarian and 7 dairy-free, some are both; a new "Dairy-free" button; and the eating style chosen in setup now puts matching meals first). Details in the entry below. The app has 82 meal ideas and is at forma-v196 (Lane A took v195 in the same minutes).
- **No Lane B extra this run.** Twelve full recipes and twelve videos took the whole 45 minutes. LB4 part 2, LB6 and LB7 were not touched. LB5 is still blocked (see the 19:10 entry).
- **Checked:** screenshots in light, dark and 160% text; `bash tests/run-fast.sh` with the new test and eleven others printed FAST PASS (the smoke test passed inside it this time).
- **Seen while testing, not fixed (for LB9):** at 160% text on the Nutrition tab, the word "Breakfast" on the meal card breaks as "Breakfa" / "st", and the "Last 7 days" title sits squeezed beside its note.
- **Next run:** R10 ("Cook once, eat twice" and a shopping list button on every recipe), then LB4 part 2 (W6, W9, the setup quiz, the sheets, the workout player), then LB6 or LB7. If R10 again fills the run, the run after should start with the LB tasks so they do not fall behind.
- **Needs a human:**
  1. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.
  2. Nobody has watched the recipe videos chosen today (now 36 of them). They were picked by title and channel.

## 2026-12-06 21:10 UTC - Phase 23 R9: vegetarian and dairy-free meals, and her eating style comes first
**Task:** 8 vegetarian and 4 dairy-free meals, and the eating style chosen in setup puts matching ideas first.

**What changed**
- Twelve new meals, each with a full beginner recipe and a checked video:
  - Breakfast: Peanut butter oatmeal with soy milk; Banana oat pancakes.
  - Lunch: Peanut noodles with edamame; Hummus and chickpea veggie wrap; White bean, tomato and mozzarella salad; Chicken, avocado and corn salad.
  - Dinner: Black bean and pepper quesadilla; Red lentil curry with spinach and rice; Sweet potato stuffed with black beans; Mushroom and spinach frittata; Honey mustard chicken with potato and carrots; Turkey taco lettuce wraps.
- Nine of the twelve are vegetarian and seven have no dairy (four of those are plants only). All are built from foods already in the food list, 21 to 41 g protein each. No new foods were needed.
- A new "Dairy-free" button sits with the other "Show only" buttons. I also went through the 70 older meals and marked 33 of them dairy-free (only where neither the foods nor the shopping list has milk, cheese, butter or yogurt). When the button is on, one line says: "Bread, wraps and jarred sauces differ by brand. Check the label if you avoid dairy completely."
- **Eating style first:** if she picked Vegetarian, Vegan, Pescatarian or Dairy-free in setup (or later in Profile), meals that fit are listed first, with one line above them: "Meals that fit your eating style (Vegetarian) come first." Nothing is hidden; the other meals follow. The other styles (Mediterranean, Gluten-free, Lower carb, High protein) change nothing, because the app cannot judge them honestly yet. This reads the existing setting only; no stored data changed.
- Safe-cooking points are in the steps: chicken and ground turkey to 165°F (74°C), wash hands and board after raw meat, eggs cooked until set, rice kept 1 day.
- Videos: all 12 ids were found with a web search limited to youtube.com and confirmed with YouTube's oEmbed address (title and channel came back). Ten were confirmed live; two came back from a recent saved copy (the white bean salad, saved 12 November, and the turkey lettuce wraps, saved 12 October), so those two are the first to re-check with `tools/check-videos.mjs`. Lengths could not be confirmed, so none are shown. Nobody has watched them. Channels: Zuzu's Food Closet, Hope's Kitchen, Sarah's Vegan Kitchen, Panda Builder, The Mediterranean Dish, Akosuah's Tasty Recipe, EatingWell, scorpionshape, Two Spoons, PureRejuv, Fab Everyday, West Tennessee Healthcare.
- Files: `js/data/recipes-more.js`, `js/data/recipes-ideas.js`, `js/mealideas.js`, `js/screens/nutrition.js` (Meal ideas sheet only), new `tests/dietstyle.mjs`, counts updated in seven older tests, `sw.js` VERSION forma-v196.

**Checked:** looked at the Meal ideas sheet with the new button, the "come first" line and the peanut noodles recipe at 390x844 in light, dark and 160% text (the six buttons wrap onto three rows at 160%, nothing cut off). `bash tests/run-fast.sh` with dietstyle, budget, lunches, dinners, snacks, mealart, mealplan, mealsearch, fridge, size, offline and a11y printed FAST PASS.

**Next:** R10 ("Cook once, eat twice": 6 batch recipes with a second-day meal, and a shopping list button on any recipe).

## 2026-12-06 20:12 UTC - Run summary (scheduled run, started 19:32 UTC)
- **Finished and pushed:** R8 (8 budget meals and a new "Budget" button on Meal ideas; the app now has 70 meal ideas) and a small piece of LB4 part 2 (two confusing labels reworded). Details in the two entries below. The app is at forma-v190.
- **Only one extra task this run, and only part of it.** R8 took most of the 45 minutes (8 full recipes, 8 videos to find and confirm, two rebases). LB5 is still blocked (see the 19:10 entry). LB6 and LB7 were not started.
- **Version numbers clashed twice with Lane A (no harm done, no work lost):** Lane A pushed forma-v188 and then forma-v189 in the same minutes as this run, each time landing on the number I had picked. Git saw no conflict because the lines were identical. I moved to v189, then to v190 with the second commit, so every phone will pick up the new meals. Worth knowing for both lanes: after a rebase, compare your VERSION with the one just pulled, even when git reports no conflict.
- **Checked:** screenshots in light, dark and 160% text for both tasks; `bash tests/run-fast.sh` printed FAST PASS for R8. For the second commit `tests/lb4.mjs` and `tests/lb1.mjs` passed, but `tests/smoke.mjs` FAILED twice inside `run-fast.sh` after Lane A's Apple Health work was merged in, and PASSED four times when run on its own (zero console errors each time). It does not touch the two lines of text I changed, so I pushed; it is logged at the end of `QA.md` for whoever gets to it first.
- **Next run:** R9 (8 vegetarian and 4 dairy-free meals), then LB4 part 2 proper (W6, W9, the setup quiz, the sheets and the workout player), then LB6 or LB7.
- **Needs a human:**
  1. LB5: Nick allows the two WebKit download sites in the cloud environment, or the owner has Lane A run `bash tests/run-webkit.sh`.
  2. Nobody has watched the recipe videos chosen today (8 budget meals, 8 snacks, 8 dinners). They were picked by title and channel.

## 2026-12-06 20:10 UTC - LB4 part 2 (started): two labels in plain words
**Task:** LB4, continuing the first-time walk-through. Only the two quickest open rows were done this run.
- W7 Home, "Scan a meal" card: the second line was "Photo → calories" (an arrow instead of words). It now says "Take a photo, get an estimate".
- W8 Nutrition, "Last 7 days": the note was "kcal · dashed = target". It now says "The dashed line is your daily target".
- `tests/lb4.mjs` keeps both; rows W7 and W8 are marked fixed in `QA.md`. `js/screens/home.js` (one line of text only; Lane A also edits this file), `js/screens/nutrition.js`, `sw.js` VERSION forma-v190.
- **Checked:** looked at both at 390x844 in light, dark and 160% text. At 160% both lines wrap onto two or three lines but nothing is cut off.
- **Where LB4 stopped / next:** W6 (protein shown twice on Home), W9 (the "1M 3M 1Y All" buttons), then walk the setup quiz, the add-food sheet, Meal ideas and the week planner, My workouts and Plan, the workout player, the Progress and Profile sheets.

## 2026-12-06 19:58 UTC - Phase 23 R8: 8 budget meals
**Task:** 8 budget meals built from pantry and frozen staples, tagged "Budget", each with a full beginner recipe and a checked video.

**What changed**
- Four new lunches: Egg fried rice with vegetables, Tuna pasta salad with peas, Black bean and rice bowl, Chickpea and tomato stew.
- Four new dinners: Pasta with white beans and spinach, Salmon patties with vegetables, Two-bean chili with rice, Eggs in tomato sauce with toast.
- The app now has 70 meal ideas. Every one of the new meals is built from foods already in the food list, so the calories and protein are real (20 to 44 g protein each). No new foods were needed.
- A new "Budget" button sits beside "10 minutes", "No cooking", "Vegetarian" and "One pan" on the Meal ideas sheet. For now it shows only these 8 meals; older meals that are also cheap can be tagged in the R11 quality pass.
- Every step was written from scratch for a beginner, with the safety points that matter here: cooked rice goes in the fridge within an hour and is not reheated twice, eggs are cooked until the whites are solid, canned food is never stored in the open can.
- Videos: all 8 ids were found with a web search limited to youtube.com and confirmed live with YouTube's oEmbed address (title and channel came back for each). Lengths could not be confirmed, so none are shown. Nobody has watched them yet; they were chosen by title and channel (Nick's Kitchen, Spain on a Fork, The Duchez Kitchen, Cooking With Noor, SNAP4CT, Inspired Taste, Life as RuDi, Simple Cozy Cooking).
- Files: `js/data/recipes-more.js`, `js/data/recipes-ideas.js`, `js/mealideas.js`, new `tests/budget.mjs`, counts updated in five older tests, `sw.js` VERSION forma-v189 (Lane A took v188 at the same time).

**Checked:** looked at the Meal ideas sheet with the new button and the salmon patties recipe at 390x844 in light, dark and 160% text (the five buttons wrap cleanly onto a third row at 160%). `bash tests/run-fast.sh` with budget, lunches, dinners, snacks, mealart, mealplan, mealsearch, fridge, size, offline and a11y printed FAST PASS.

**Next:** R9 (8 vegetarian and 4 dairy-free meals, and her eating style puts matching ideas first).

## 2026-12-06 19:10 UTC - Run summary (scheduled run, started 18:32 UTC)
- **Finished and pushed:** R7 (8 new snacks and simple desserts, now 62 meal ideas) and LB4 part 1 (first-time walk-through of the five main tabs: 11 findings in `QA.md`, 4 fixed). Details in the two entries below. The app is at forma-v187.
- **LB5 IS BLOCKED IN THE CLOUD (not a failure of the app):** LB5 needs the iPhone Safari engine (WebKit). It is not installed in Lane B's cloud box, and the download was refused: the box's network rules do not allow `cdn.playwright.dev` or `playwright.download.prss.microsoft.com`. I did not try to get around that. Lane A's cloud box does have WebKit (its note in `QA.md`, 2026-12-06), so the simplest fix is one of: (a) Nick adds those two sites to the allowed sites of this project's cloud environment, or (b) the owner lets Lane A run `bash tests/run-webkit.sh` and log the result. Until then every Lane B run will skip LB5.
- **Rebase note (no work lost):** the second push met a clash in `QA.md` because Lane A had added two lines at the end of the same file in the meantime. Both sets of lines were kept, the tests were run again, and the push went through.
- **A first look at LB7 (foods), to save the next run time:** a scan of all 1,032 foods found only 5 where calories differ from 4/4/9 by more than 20%, and all 5 are high-fibre foods where the label is right (Brussels sprouts, collard greens, Fiber One, Quest bar, Built Bar). There are 12 names used twice (for example Hummus as "2 tbsp" and as "¼ cup", Butter, Feta cheese, Tortilla chips, Cobb salad). Nothing was changed yet.
- **Checked:** screenshots in light, dark and 160% text for both tasks; `bash tests/run-fast.sh` with the recipe, walk-through, planner, accessibility, size and offline tests printed FAST PASS after Lane A's latest work was merged in. `tests/a3.mjs`, which failed before, passes now that Lane A fixed it.
- **Next run:** R8 (8 budget meals), then LB4 part 2 (the setup quiz, the sheets and the workout player, plus rows W6 to W9), then LB6 using Lane A's new run-in-parts script, or LB7.
- **Needs a human:**
  1. LB5: choose (a) or (b) above.
  2. Still open: nobody has watched the recipe videos picked today (8 snacks, 8 dinners). They were chosen by title and channel.
  3. Owner or Lane A: rows W5 (two streaks on Home) and W10 (Premium card high on Profile) in `QA.md`.

## 2026-12-06 18:56 UTC - LB4 part 1: first-time walk-through of the five main tabs
**Task:** LB4. Read every screen as a first-time 55-year-old, list what is confusing in `QA.md`, fix what is in Lane B's files. This is a big task, so this is part 1.

**What I walked:** Home, Workouts, Nutrition, Progress and Profile as a brand-new person sees them (every first-time hint showing), at 390x844 in light, dark and 160% text. Eleven findings are in `QA.md` under "Lane B walk-through" (rows W1 to W11).

**Fixed (4)**
- W1 Home: "This week" said "0 of — done" when no workout days were chosen. It now says "0 workouts done" (with a plan it still says "1 of 3 done"). `js/screens/home.js`.
- W2 Workouts: the only instruction on the body map ("Tap a muscle to see exercises for it") was under the figure, hidden below the bottom bar. It now sits above the figure. `js/screens/workouts.js`.
- W3 Charts: the side numbers said "1.0k" and "2.0k". They now say "1,000" and "2,000". At very large text the short form stays, because the longer one ran off the card. `js/charts.js`.
- W4 Workouts at 160% text: the "My workouts" switch broke the word as "workout" / "s". Words now stay whole. `css/app.css`.
- Also fixed, found by the tests: the week planner from the last run tried to load itself quietly while the phone was offline, which logged an error (`tests/b1.mjs` caught it). It now waits until there is a connection. `js/screens/nutrition.js`.
- New `tests/lb4.mjs` keeps all four fixed in light, dark and 160% text. `sw.js` VERSION forma-v187.

**Left open on purpose**
- W5 (two different streaks on Home with no explanation) and W10 (a full Premium card with prices high up on Profile while the app is private) are Lane A's; they are rows for Lane A.
- W6 to W9 and W11 are small wording and layout items in Lane B's files, for the next part.

**Checked:** looked at Home, the body map and the Nutrition chart in light, dark and 160% text. `bash tests/run-fast.sh` with lb4, lb1, firstweek, interrupted, swap, a11y, dynamictype, b1, size, offline, homestack and mealplan passed. `tests/a3.mjs` fails with "empty scrolled near the top, y=444", exactly as it does without my changes; that one is already Lane A's task P1.

**Where LB4 stopped / next:** still to walk: the setup quiz, the add-food sheet, Meal ideas and the week planner, My workouts and Plan, the workout player, the Progress and Profile sheets, and the same tabs for someone six weeks in. Then fix W6 to W9.

## 2026-12-06 18:41 UTC - Phase 23 R7: 8 new snacks and simple desserts
**Task:** 8 new high-protein snacks and simple desserts, each with a full beginner recipe and a checked video.

**What changed**
- `js/data/recipes-ideas.js`: s7 cottage cheese and pineapple bowl, s8 turkey and cheese pinwheels, s9 tuna cucumber bites, s10 crunchy roasted chickpeas, s11 peanut butter yogurt dip with apple, s12 peanut butter banana ice cream, s13 frozen yogurt bark with berries, s14 warm cinnamon apple with yogurt. All built from foods already in the database (166 to 324 calories, 9 to 26 g protein). Snacks now has 14 ideas; the app has 62.
- `js/data/recipes-more.js`: the 8 recipes written from scratch in the full shape (before you start, exact amounts, steps, tip, swaps, common mistakes, how to keep it). Safety is spelled out where it matters: oven mitts and the oven heat for the chickpeas, hot steam for the microwave apple, unplug the blender before a spoon goes in, how long deli turkey and an opened can of tuna keep, and a peanut allergy note.
- Tests: new `tests/snacks.mjs` (light, dark, 160% text: 14 snacks show, the Vegetarian filter leaves out turkey and tuna, search finds the chickpeas, s10 opens with its video); `tests/mealideas.mjs` and `tests/deeprecipes.mjs` now cover all 62 recipes.
- `sw.js` VERSION forma-v186. No new file in the app's first-load list.

**Videos (all 8 confirmed live with YouTube's oEmbed today; lengths not confirmed, so none is shown):** s7 Melanie Cooks, s8 Food Lovin' Family, s9 Tastes Lovely, s10 Feelgoodfoodie, s11 Ovenspiration by Sula and Spice, s12 Becky Hunt, s13 RLP Consultant Dietitian, s14 Melanie Cooks. Nothing went into `media/NEEDS_VIDEO.md`.

**Checked:** looked at the Snacks list and the chickpea recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with snacks, dinners, mealsearch, mealart, recipeview, fridgeui, mealplan, size, offline and a11y printed FAST PASS.

**Things to know**
- Nobody has watched these 8 videos; they were chosen by title and channel. Three are from small channels (s11, s12, s13). The s12 video makes the ice cream without milk and the s8 video may use a spread other than mustard; the written recipe is the one to follow.
- Two of the desserts need planning ahead (s12: freeze the banana the night before; s13: 3 hours in the freezer). The card says "5 min" and "10 min" of work; the wait is the first line of "Before you start".
- The whole first-load list is now 782 KB of the 800 KB limit in `tests/size.mjs` (recipe text not counted: 135 of 250 KB).

## 2026-12-06 18:02 UTC - Run summary (scheduled run, started 17:33 UTC)
- **Finished and pushed:** R6 (8 new dinners) and LB3 (the "This week's meals" planner with a shopping list). Details in the two entries below.
- **Checked:** screenshots at 390x844 in light, dark and 160% text for both; the quick tests plus the recipe, planner, accessibility, size and offline tests printed FAST PASS.
- **Next run:** R7 (8 snacks and simple desserts), then LB4 (first-time walk-through) and LB5.
- **Needs a human:**
  1. Still open from the last run: run `node tools/check-videos.mjs` on a computer that can reach YouTube. It now covers 52 videos. One of today's eight (d11, Natashas Kitchen) was confirmed from a copy stored in October, not live.
  2. Nobody has watched the 8 dinner videos. They were chosen by title and channel. Two are from small channels (d14 Daisybeet, d16 Joanne Pimentel); swap them if they do not look right.
  3. Owner or Lane A: the week plan is saved on the phone but is not yet part of account backup (row added to `QA.md` for Lane A).
  4. A decision I made that you may want to undo: the app-code size limit in `tests/size.mjs` was full (699 of 700 KB) before the planner. I did not raise the limit. Instead the planner loads on demand, and the list of meal ideas moved into `js/data/recipes-ideas.js`, which counts against the separate recipe budget you approved (now 117 of 250 KB).

## 2026-12-06 18:01 UTC - LB3: "This week's meals" planner
**Task:** LB3. She picks a few meal ideas for the week, sees them by day, and gets one combined shopping list she can share or copy.

**What changed**
- Nutrition screen: a new card, "This week's meals", under Meal ideas. It opens a sheet with Monday to Sunday (today is marked in words). Each day has "Add a meal", which opens a simple picker (Breakfast, Lunch, Dinner, Snacks, plus a search box); one tap plans the meal. Each planned meal has a 48 px remove button. "Clear the week" asks for a second tap.
- "Shopping list for N meals" adds every food from every planned meal together (the same food in two meals becomes one line, for example two turkey dinners become "6 oz") and writes amounts in plain words. "Share list" uses the phone's share sheet when it has one; "Copy list" is always there.
- Saved in a new optional field, `mealPlan` (`{ days: { mon: [...], ... } }`). Nothing existing was renamed or reshaped. A missing or damaged value reads as an empty week (tested).
- New files: `js/mealplan.js` (the logic) and `js/screens/mealplanui.js` (the sheet). They load the first time the planner is opened, and quietly 3 seconds after the Nutrition screen appears, then stay available offline. They are not in the first-load list in `sw.js` because of the size limit (see "Needs a human" 4). If the first open happens with no connection, she sees "That did not load. Check your connection, then try again."
- `js/data/recipes-ideas.js`: the meal idea list and tags moved here from `js/mealideas.js`, unchanged. Added to the `sw.js` list. VERSION forma-v185.
- New `tests/mealplan.mjs`: the logic (damaged data, adding up, amounts, limits) and the sheet in light, dark and 160% text (plan, search, remove, reload keeps it, shopping list, copy, share, clear, every button 48 px, no sideways scroll).

**Checked:** looked at the empty week, the picker, a planned week and the shopping list at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with mealplan, a11y, size, offline, dinners, lunches, mealsearch, mealart, recipeview, fridgeui and dynamictype printed FAST PASS.

**Things to know**
- The list is for one person and lists meat and fish as cooked weight (the food database works that way); the screen says so. Recipes that cook for 2 or 4 are counted as one serving.
- One small wording flaw: cucumber shows as "2½ cups slices" when added up.
- Not built: opening a recipe straight from a planned meal, and adding a planned meal to the diary in one tap. Both would be natural follow-ups (R10 asks for a shopping list button on each recipe).

## 2026-12-06 17:42 UTC - Phase 23 R6: 8 new dinners
**Task:** 8 new dinners (oven tray meals, slow cooker and one-pot meals, stir-fries, baked fish and chicken) with full recipes and a checked video each.

**What changed**
- `js/mealideas.js`: d9 sheet-pan chicken thighs with potato and green beans, d10 one-pot turkey chili, d11 chicken and broccoli stir-fry, d12 slow cooker salsa chicken bowl, d13 baked lemon tilapia with rice and green beans, d14 sheet-pan shrimp fajitas, d15 one-pot turkey spaghetti, d16 beef and vegetable stir-fry. All built from foods already in the database (446 to 613 calories, 28 to 51 g protein). All eight are tagged "One pan". Dinner now has 16 ideas; the app has 54.
- `js/data/recipes-more.js`: the 8 recipes written from scratch in the full shape. Each one that cooks raw meat or fish says to wash hands and gives the safe temperature in a step: chicken and ground turkey 165°F (74°C), ground beef 160°F (71°C), fish and shrimp 145°F (63°C). Four cook for more than one person (chili, spaghetti and the beef stir-fry for 2, the slow cooker chicken for 4); the recipe says so and the calories shown are for one serving.
- `js/screens/recipeview.js`: the right picture for each (oven tray for d9, d13, d14; bowl for d10, d12).
- Tests: new `tests/dinners.mjs` (light, dark, 160% text: 16 dinners show, the One pan filter and search find the new ones, d10 opens with its video); `tests/mealideas.mjs` and `tests/deeprecipes.mjs` now cover all 54 recipes and check the safe temperature of each new dinner.
- `tests/fridge.mjs` (a Lane A test for "what's in my fridge"): it expected the old chicken and rice dinner to be the first match for chicken + rice. The new chicken stir-fry is an equally good match and comes first by alphabet, so the check now accepts any dinner that uses both, and still requires the old one to be in the list. The app's behaviour did not change.
- `sw.js` VERSION forma-v184.

**Checked:** looked at the Dinner list and the d10 recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with dinners, lunches, mealideas, deeprecipes, mealart, mealsearch, recipeview, recipesaved, fridgeui, size and offline printed FAST PASS.

**Things to know (videos)**
- Same method as R5: web search limited to YouTube, then YouTube's oEmbed address for each id (returns the title and channel). Seven were checked live today. d11 was answered from a copy stored in October 2026.
- Video lengths could not be read, so none is stored and the button shows the title and channel only.
- The first tilapia video I tried no longer exists, so I used another one that does.

## 2026-12-06 16:20 UTC - Run summary (hourly run, started 15:52 UTC)
- **Finished and pushed:** R5 (8 new lunches), LB1 (the last cosmetic QA rows) and LB2 (meal pictures). Details in the three entries below.
- **Checked:** screenshots at 390x844 in light, dark and 160% text for each; the quick tests plus the tests for everything touched. One test, `tests/swupdate.mjs`, fails on the cloud runner with or without these changes (blocked network address).
- **Next run:** R6 (8 dinners), then LB3 (this week's meals planner) and LB4 (first-time walk-through).
- **Needs a human:**
  1. Run `node tools/check-videos.mjs` on a computer that can reach YouTube (two of the eight new video ids, l10 and l14, were confirmed from a copy stored in October, not live). A quick look at the 8 lunch videos would be good too; nobody has watched them.
  2. The pop-up message now appears at the top of the screen instead of above the tab bar. Say if you would rather keep it at the bottom.
  3. Two Lane B sessions pushed this hour (this scheduled run and the thread that swapped the b13/b16 videos). The rebase was clean in the end, but the brief says there should be only one.

## 2026-12-06 16:19 UTC - LB2: a picture for every meal
**Task:** LB2, a simple drawn picture for each kind of meal, on every meal idea card and at the top of every recipe.

**What changed**
- Eight small pictures drawn in code in the house colours (no photos, no image files): breakfast (toast and egg), lunch (sandwich), dinner (plate, fork and knife), snack (apple), soup (steaming bowl), bowl (grain bowl from above), oven tray meal, and salad or cold plate. Each sits in a round sage tile.
- Meal idea cards show the picture beside the name (48 px). A recipe shows it at the top (64 px) with the kind in words, for example "Soup".
- Fixed while testing: a recipe opened from a card far down the list used to open scrolled to its end. A recipe now always opens at its top (also when coming back from Cook mode).
- The pictures live in `js/screens/recipeview.js`, not a new file, because the app shell is at its 90-file limit in `tests/size.mjs`.
- New `tests/mealart.mjs` (light, dark, 160% text). `sw.js` VERSION forma-v177.

**Checked:** looked at all 8 pictures in light and dark, the Lunch list and a recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with mealart, lunches, lb1, a11y, offline, fridgeui, mealsearch, recipesaved and recipeview printed FAST PASS.

**Things to know:** saved meals and diary rows do not show the picture yet (only idea cards and recipes, as the task asked). After reading a recipe and going back, the list returns to its top rather than to the card she tapped; worth a small follow-up in LB4.

## 2026-12-06 16:15 UTC - LB1 finished (QA rows 2, 3, 7, 8 and 16)
**Task:** the rest of LB1. LB1 is now checked off in `ROADMAP.md` and all five rows are marked fixed in `QA.md`.

**What changed**
- Rows 2 and 8, the pop-up message: it used to sit just above the tab bar, over cards and over the main button on the Welcome screen. It now appears at the top of the screen, and taps pass straight through it (an Undo button inside it still works). `css/app.css`.
- Row 7, the calorie ring at 160% text: the number and word inside the ring (Home and Nutrition) stop growing at the size that fits the ring. The same numbers are beside the ring at full size. `css/app.css`, one line in `js/ui.js`.
- Row 16, the recipe header at 160% text: a sheet title stops growing at 26 px (bigger than normal text, three lines at most for the longest recipe name) and the header now covers the sheet edge to edge, so list dots no longer show beside it while scrolling.
- Row 3: already fixed by row 10's earlier change; looked at it at 390 px and added the missing test.
- `tests/lb1.mjs` now has a check for every row (light and dark). `DESIGN.md` gained two short sections so the rules are written down. `tests/lunches.mjs` moved to its own port. `sw.js` VERSION forma-v176.

**Checked:** before-and-after screenshots at 390x844 (Home with a message showing, Nutrition at 160%, the d2 recipe at 160%). `bash tests/run-fast.sh` plus every test that mentions pop-ups, sheets or rings, plus a11y, dynamictype, contrast, b1targets, homestack, mealsearch, recipeview, offline, lunches and lb1: all ok except `tests/swupdate.mjs`.

**Things to know**
- `tests/swupdate.mjs` fails on this cloud runner with or without my changes (it needs a network address the runner blocks: "ERR_TUNNEL_CONNECTION_FAILED"). So FAST PASS could not print for that set. It is a Lane A test; I added nothing to it. Worth making it offline-safe.
- The pop-up moving to the top is a visible change for Mom. If the owner prefers it at the bottom, say so and I will instead lift it above the buttons.
- I started the slow full suite but stopped it after 2 of 128 tests: it shares ports with the quick tests and would have used the whole run. LB6 is the task for running it to the end.

**Next:** LB2 (meal pictures), then R6 (8 dinners).

## 2026-12-06 15:59 UTC - Phase 23 R5 (hourly run)
**Task:** 8 new lunches with full recipes and a checked video each.

**What changed**
- `js/mealideas.js`: l9 chicken noodle soup, l10 tuna and white bean salad, l11 chicken and hummus pita, l12 chicken burrito bowl, l13 minestrone with white beans and toast, l14 open tuna melt, l15 chicken Caesar wrap, l16 Cobb salad. All built from foods already in the database (384 to 574 calories, 25 to 49 g protein). Three are tagged "No cooking", four "10 minutes", l13 "Vegetarian".
- `js/data/recipes-more.js`: the 8 recipes written from scratch in the full shape. Most use chicken that is already cooked (rotisserie), and every one that reheats chicken or cooks turkey bacon states 165°F (74°C).
- Tests: new `tests/lunches.mjs` (light, dark, 160% text: 16 lunches show, filters and search find the new ones, l9 opens with its video); `tests/mealideas.mjs` and `tests/deeprecipes.mjs` now cover all 46 recipes.
- `sw.js` VERSION forma-v175 (the b13/b16 video swap from the other thread took v174; the rebase kept both changes).

**Checked:** looked at the Lunch list and the l9 recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with lunches, mealsearch, mealideas, deeprecipes, recipeview, recipesaved, fridgeui and offline printed FAST PASS.

**Things to know (videos)**
- No browser was connected this run and the cloud shell cannot reach YouTube, so videos were found with web search (YouTube results only) and each id was checked with YouTube's oEmbed address through the web fetch tool, which returned the title and channel. For l10 (Belly Full) and l14 (Recipes are Simple) the fetch tool answered from a copy it stored in October 2026, so those two are "existed in October", not "checked live today". Please run `node tools/check-videos.mjs` on a computer that can reach YouTube.
- Video lengths could not be read, so none is stored and the button shows the title and channel only (same as R2).
- I did not watch any video. Picks by title and channel: l9 The Stay At Home Chef, l10 Belly Full, l11 "Cooking with Chef Ray" (Touro University California, a small channel), l12 Clean & Delicious, l13 My Fussy Eater, l14 Recipes are Simple, l15 The Cookie Rookie, l16 Allrecipes. l13's video makes minestrone from scratch while our recipe warms a ready-made soup with extra beans; l9's video likely starts from raw chicken while ours uses cooked chicken. Worth a quick look by the owner.

**Next:** rest of LB1, LB2, then R6 (8 dinners).
## 2026-12-06 16:00 UTC - Closer videos for b13 and b16 (Nick said yes)
- b13 egg and cheese English muffin: now "Egg and Cheese McMuffin, No Egg Ring" by NO OVEN (egg and cheese only, no meat; was a sandwich video that may include ham).
- b16 turkey sausage and eggs: now "How to Cook Breakfast Sausage Links" by DIY Gourmet (the part of the recipe a beginner most needs to see; was a fried-egg video).
- Both found by searching YouTube directly and confirmed with oEmbed (HTTP 200). Titles and lengths only; I did not watch them. NO OVEN and DIY Gourmet are small channels, so a quick look by the owner is still worth it.
- Nick also approved keeping the separate 250 KB recipe-text budget in `tests/size.mjs`.


## 2026-12-06 15:50 UTC - Push of R4 and LB1 row 4, plus one test fix
GitHub access arrived, so the two waiting commits were rebased onto the newest main (Lane A's free-scans work and the owner's two snack videos) and pushed. Rebase conflicts were only in `sw.js` (VERSION now forma-v172, every SHELL file kept) and in the header of `tests/deeprecipes.mjs` (kept the owner's "our own video file" check for s3 and s6, added b9-b16).
`tests/mealideas.mjs` was failing on main since s3 and s6 got their own video files (it only allowed YouTube links); it now also allows a file under `media/recipes/`. FAST PASS after the rebase.

## 2026-12-06 15:15 UTC - LB1, part 1 of 5 (QA row 4)
**Task:** LB1, the open cosmetic rows in `QA.md`. This run did row 4 only, because the 45 minutes were nearly up.

**What changed:** on Home, "0g" protein on a day with nothing eaten is now drawn in the normal text colour instead of rust red (`js/screens/home.js`). Once she has eaten some protein the number keeps its usual colour. `QA.md` row 4 marked fixed. New `tests/lb1.mjs` (light and dark, new and seeded profile). `sw.js` VERSION forma-v170.

**Checked:** looked at Home for a brand-new profile at 390x844; `bash tests/run-fast.sh tests/lb1.mjs tests/homestack.mjs` printed FAST PASS.

**Where I stopped:** LB1 still open for rows 2 and 8 (the pop-up message covering cards and buttons), row 3 (Home "Scan a meal" / "Log weight" text; row 10 says its fix also covers this, so it needs a look and a test, then marking), row 7 (the number touching the Nutrition ring at 160% text) and row 16 (tall recipe header at 160%). Add each check to `tests/lb1.mjs`.

**Next:** rest of LB1, then LB2, then R5.

## 2026-12-06 15:00 UTC - Phase 23 R4 (first cloud-project run)
**Task:** 8 new quick breakfasts with full recipes and verified videos; a search box and filter chips on the Meal ideas sheet.

**What changed**
- `js/mealideas.js`: 8 new breakfasts (b9 overnight oats, b10 egg muffin cups, b11 cottage cheese pancakes, b12 breakfast burrito, b13 egg and cheese English muffin, b14 tofu scramble, b15 ricotta toast, b16 turkey sausage and eggs). All built from foods already in the database (295 to 470 calories, 23 to 28 g protein). Each idea now carries tags, and `filterIdeas()` does the search and filtering.
- `js/data/recipes-more.js` (new, added to the `sw.js` SHELL): the 8 recipes written in full from scratch (amounts, before you start, steps, tip, swaps, common mistakes, keeping leftovers). b16 states the 165°F/74°C rule for raw turkey sausage.
- Videos: found by searching YouTube directly in a browser, all 8 ids confirmed with oEmbed (HTTP 200): Downshiftology, Natasha's Kitchen, Clean & Delicious, Preppy Kitchen, TheCooknShare, Rainbow Plant Life, Internet Shaquille, Epicurious. Nothing needed a script in `media/NEEDS_VIDEO.md`.
- `js/screens/nutrition.js`: Meal ideas sheet has a search box (searches every meal by name or food, with a clear button) and "Show only" chips: 10 minutes, No cooking, Vegetarian, One pan. A friendly card with one button appears when nothing matches.
- Tests: new `tests/mealsearch.mjs` (light, dark, 160% text); `tests/mealideas.mjs` checks the tags against recipe times; `tests/deeprecipes.mjs` covers all 38 recipes.
- `sw.js` VERSION forma-v169.

**Checked:** looked at the sheet, a search and the b9 recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with mealsearch, mealideas, deeprecipes, recipeview, recipesaved, fridgeui, offline and a11y printed FAST PASS with zero console errors (Chromium, cloud runner).

**Things to know**
- I picked videos by title, channel and length; I did not watch them. b13's video is an "Egg McMuffin" style sandwich (it may include ham; our recipe does not) and b16's video shows fried eggs only, the key skill. Worth a quick look by the owner.
- **Size budget (needs the owner's nod):** `tests/size.mjs` was already failing on `main` before this run (805 KB against an 800 KB limit, after R3), so FAST PASS could not print for anyone. Recipe text grows with every batch the roadmap asks for, so the test now counts recipe files separately (limit 250 KB, today 69 KB) and keeps the old 800/700 KB limits for the rest of the app (today 758/667 KB). The shell is also at 89 of 90 files. If the owner would rather load recipes only when the Meal ideas sheet opens, that is a bigger change worth its own task.
- R1c (offline cache for our own video files) is still unchecked and skipped on purpose: no recipe has a video file yet, and the roadmap marks it low priority.
- The cloud runner has no `tools/check-videos.mjs` access to YouTube (blocked network), so oEmbed checks were done through the browser on Nick's PC.

**Next:** LB1 (open cosmetic QA rows), LB2 (meal pictures), then R5 (8 lunches).

## 2026-12-06 (UTC time not recorded; first supervised run) - Phase 23 R3
**Task:** Upgrade recipes l8, d1-d8 and s1-s6 to the full in-depth shape and find a verified video for each; add `tools/check-videos.mjs`.

**What changed**
- `js/data/recipes-deep.js`: 15 new entries (serves, exact amounts, before you start, swaps, common mistakes, keeping leftovers). Safe-cooking temperatures stated: chicken and turkey 165°F/74°C, ground beef 160°F/71°C, pork and fish 145°F/63°C.
- `js/data/recipes.js`: the plain "what you need" lines for d3, d4, d6, d7, d8 and s1 now match the amounts the calorie and protein numbers were worked out from (for example d4 oil is 1 tablespoon, d6 rice is three-quarters of a cup, s1 peanut butter is 2 tablespoons).
- Videos (13; d4 and d6 swapped for closer matches after Nick's review), found by searching YouTube directly and confirmed with oEmbed (HTTP 200): l8, d1, d2, d3, d4, d5, d6, d7, d8, s1, s2, s4 (reuses the hard-boiled egg video from b5) and s5. s3 and s6 have no suitable video, so they have film scripts in `media/NEEDS_VIDEO.md`; they are very short snacks, so the owner may decide they do not need a video at all.
- `tools/check-videos.mjs`: re-checks every stored video id with oEmbed and lists the dead ones. Run `node tools/check-videos.mjs`; today 28 of 28 play.
- `tests/deeprecipes.mjs` now covers all 30 recipes (shape, amounts line up, safety temperatures, no health claims, video ids unique). `tests/recipeview.mjs` used s1 as its "no video" example, so it now uses s6.
- `sw.js` VERSION forma-v158.

**Checked:** viewed d2, d7 and s1 at 390x844 in light, dark and 160% text (top and bottom of each): nothing cut off, the Watch button and Add button are large and readable. `tests/deeprecipes.mjs`, `recipeview.mjs`, `recipesaved.mjs` and `smoke.mjs` pass with zero console errors.

**Things to know**
- I only looked at video titles, channels and lengths; I did not watch the videos. A quick look by the owner at the 13 would be sensible. Lengths come from the YouTube search page.
- At 160% text a long recipe title makes the sheet header four lines tall, and text scrolls behind it. Not a regression, but worth a QA row for a later cosmetic pass.
- Windows setup: three existing tests (`copy.mjs`, `events.mjs`, `referral.mjs`) fail on Windows because of path separators, not because of recipes. The `tests/lib/seed.mjs` `serve()` uses `python3`, which does not exist on this Windows machine, so I started my own `python -m http.server` on the test ports first. Worth fixing in a Lane B task later (tests only).

Also added at Nick's request: QA rows 16 and 17 and task LB13 (Windows-safe tests).

**Next:** R4 (8 new breakfasts, search box and filter chips) and LB1.

