# What Kindstart does

A plain-English list of every feature, where to find it, and the words the app itself uses. Written for the App Store listing and for anyone who wants to know what is in the app without opening the code.

**Kept honest by a test.** `tests/featuresdoc.mjs` runs in every quick check. It fails if a number here stops matching the app (exercises, programs, foods, meal ideas), if a price is written here, or if a word the app never uses about her slips in. Prices live in one place only, `js/config.js`.

Last checked against the app: 2026-12-07 (forma-v232).

## In one paragraph

Kindstart is a calm, kind fitness and food app for women who want to get stronger at their own pace. It covers the whole day in one place: gentle workouts with a cartoon showing each move, a food diary with over 1,000 foods, 201 easy meal ideas with step-by-step recipes, and progress tracking that celebrates showing up. Nothing is shamed, nothing is hidden behind small print, and everything she enters stays on her phone unless she chooses otherwise.

## Who it is for

Someone who has never used a fitness app. The text is large, the buttons are big, every unfamiliar word has a small ⓘ that explains it, and every exercise has an easier version.

---

## Getting started

| Feature | Where | What she sees |
|---|---|---|
| A short setup | First time the app opens | "Get started", then a few friendly questions: her name, her goal (Feel healthier, Maintain my weight, Lose weight, Build muscle & strength), how active she is, what equipment she has, which days suit her, and any spots to go easy on (knees, back, shoulders and so on). Several of them can be skipped. |
| Daily targets made for her | End of setup, and Profile | About how many calories, and how much protein, carbs and fat, worked out from her age, height, weight, activity and goal. Always shown as estimates. |
| A first workout ready to go | Home | A short starter workout is already waiting, so the first tap can be "Start". |
| A gentle first week | Home | A small checklist for the first days: a workout, a meal, a glass of water. |

## Home

| Feature | Where | What she sees |
|---|---|---|
| Today at a glance | Home | "Today's nutrition" with calories left, and Protein, Carbs and Fat bars. "Today's workout", or on a rest day: "A walk or stretch is always a good idea." |
| Daily streak | Top of Home | Tap it for "Your daily streak": current streak, best streak and the last two weeks. "Open Kindstart each day to keep it going." |
| This week | Home | A strip of the seven days. A small ring means a workout is planned, a filled dot means it is done. |
| A kind recap | Home | "You showed up 4 days this week. A workout, a meal or a glass of water all count." Rest days never break her weeks in a row. |
| Try a 5-minute stretch | Home, on rest days | A short, gentle routine for days with nothing planned. |
| Get your 4-week plan | Home | "Three quick questions, then a gentle plan shaped around you. Your current workouts stay saved." |
| Quick buttons | Home | "Scan a meal", "Log weight", "Build a workout", "My workouts", "Log a walk or other activity". |
| Welcome back | Home, after time away | A warm note and an easy way back in. No mention of what was missed. |
| Back up your progress | Home, now and then | A reminder that a backup file keeps her data safe. |

## Workouts

| Feature | Where | What she sees |
|---|---|---|
| Tap the body | Workouts, Body map | A front and back drawing of the body. "Tap a muscle to see exercises for it", or pick Chest, Shoulders, Arms, Abs & Core, Back, Glutes or Legs. |
| 152 exercises | Workouts, any muscle | Each has a moving cartoon of the move, "How to do it" steps, "Form tips", the main muscles, the equipment needed, a good amount for her level (Beginner, Intermediate, Advanced), "Make it easier", a "Gentle version" with a chair or wall, and a "Harder option". |
| Only what she can do at home | Any muscle list | "Only exercises for my equipment" hides moves that need equipment she does not have. |
| Watch a real-person video | Exercise details | Opens a YouTube search for that move. |
| My workouts | Workouts, My workouts | Her own saved workouts. "New workout" builds one move by move, "Suggest one" makes one for her. |
| Gentle 10-minute resets | Workouts, My workouts | "Desk reset", "Bedtime wind-down" and "Morning stiffness". Every move has an easier version. |
| 12 programs | Workouts, Plan, Programs | Step-by-step plans of 4 to 8 weeks (the Lift track also gets seven 8 to 12 week lifting programs with a deload every fourth week): Strong at 50, Kind to your joints, Better balance, Tone at home, Walk + strength, 10-minute days, Stronger back and posture, Desk-worker reset, Pelvic floor and core gently, Seated strength, Short on time, Dumbbell strength. "You can change your mind any time." |
| Plan and calendar | Workouts, Plan | A month calendar with planned and completed days, a weekly routine she can edit, what is coming up, and "Repeat last week's plan". |
| Posture and pelvic floor | Workouts, Plan | "Short ideas and gentle moves, at your pace." |
| The workout player | Start any workout | One move at a time in large type, with the cartoon, "Complete set", a rest timer with a soft chime, and what comes next. The screen stays on. |
| Swap this move | In the player | Trade a move for a similar one, for today or for good. |
| Warm-up and cool-down | Player, set in Profile | "A few easy stretches before and after workouts." |
| Go-easy spots | Everywhere in workouts | Plans and suggested workouts steer around moves that are hard on a spot she named in setup. |
| After a workout | End of the player | A summary, "How hard did that feel?" and room for a note to herself. |
| Log a walk or other activity | Home and Workouts | Walk, Swim, Bike, Yoga or stretch class, Dance, Gardening or Something else, with minutes and how it felt. "It all counts." |
| Past workouts | Workouts | Every finished workout and activity. Each can be opened, fixed or deleted. |
| Gentle mode | Profile | "Show easier chair or wall versions first." |
| Progress on her terms | Player | From what she logged and how it felt, Kindstart suggests a weight for next time. Nothing changes unless she taps. |

## Food

| Feature | Where | What she sees |
|---|---|---|
| Food diary | Nutrition | Breakfast, Lunch, Dinner and Snacks for any day, with calories remaining and Protein, Carbs and Fat. |
| Over 1,000 foods | Nutrition, Add food, Search | Everyday foods with honest typical values. "Values are typical averages; brands vary." |
| Scan a barcode | Add food | "For packaged foods. You can check the numbers before saving." |
| Recent and saved meals | Add food | Foods she logged lately, and whole meals she saved with "Save as a meal", one tap to add again. |
| Type it in | Add food, Manual | Enter any food by hand. It is kept in My foods to use again, edit or delete. |
| Copy yesterday | Any meal | Brings yesterday's breakfast, lunch or dinner across in one tap. |
| Water | Nutrition | Glasses of water for the day, with plus and minus. |
| Protein ideas | Nutrition | "Easy foods that help you reach about 86 g" (her own number), with filters such as Quick, Under 200 calories, and Plants. |
| Fresh, light snacks | Nutrition | "Fruit and vegetables that fill you up gently." |
| Lower-salt picks | Nutrition | "Plain, simple foods you cook or prepare yourself." |
| Last 7 days | Nutrition | A small chart of the week against her daily target. |
| Eating style | Profile | No preference, Vegetarian, Vegan, Pescatarian, Mediterranean, Gluten-free, Dairy-free, Lower carb or High protein. Meal ideas follow it. |

## Meal ideas and recipes

| Feature | Where | What she sees |
|---|---|---|
| 201 meal ideas | Nutrition, Meal ideas | "Simple meals with plenty of protein." Breakfasts, lunches, dinners and snacks. Every meal is built from foods in the food list, so the calories and protein on each card are real. |
| Show only | Meal ideas | 10 minutes, No cooking, Vegetarian, One pan, Budget, Dairy-free, and Cook once, eat twice. There is a search box too. |
| Search meals | Meal ideas, and the week planner's meal picker | Type a food, part of a word, or what you want: "quick", "vegetarian", "high protein", "dairy free", "no cook", "one pan", "cheap", or a meal time like "dinner". Small typos still work ("chiken"). The best match comes first. If nothing fits exactly, the closest meals are shown with the line "No exact match. These are the closest." |
| Search foods | Add food | Type a food, part of a word ("ban"), an amount with it ("2 eggs") or a whole spoken sentence. Small typos still work ("chiken brest"). The best match comes first. If no food has every word ("chicken pineapple"), up to 6 foods with the most of the words are shown with the line "No exact match. These are the closest." |
| How to make it | Any meal idea | A recipe written for a beginner: exact amounts, "Before you start", one action per step, safe cooking temperatures, swaps, "Common mistakes" and "Keeping leftovers". |
| A video for each recipe | Recipe | A chosen YouTube video of someone cooking a dish like it. |
| Cook mode | Recipe | "One big step at a time", with timers. "Your screen stays on while Cook mode is open." |
| One tap adds the whole meal | Meal ideas and recipes | "Add to Breakfast" (or Lunch, Dinner, Snacks) puts every item in the diary. She can change any item afterwards. |
| Shopping list | Recipe | A list for that meal she can copy into a message or her notes. |
| This week's meals | Nutrition | "Plan a few meals and get one shopping list." Meals by day, Monday to Sunday, and one combined list. |

## Progress

| Feature | Where | What she sees |
|---|---|---|
| Your progress | Progress | Workouts done, weeks in a row and personal bests. Marked "Private". |
| Since you started | Progress | "That's about 6 weeks of showing up for yourself", and her best week so far. |
| Body weight | Progress, and "Log weight" on Home | A chart over 1 month, 3 months, 1 year or All, and every entry. "Set a goal (optional)" adds a goal line and a kind note about the last 4 weeks. |
| Workout consistency | Progress | Workouts per week against her plan. |
| Calories and protein | Progress | The last 14 days, averaged over the days she logged. |
| Personal bests | Progress | Recorded by themselves when she lifts a little more than before. |
| Measurements | Progress | "Track waist, hips and more. It is often more telling than the scale." |
| Progress photos | Progress | Kept on her phone. |
| 12 badges | Progress | For first steps and for steady habits, such as First workout, 7 days of food logging, and daily streaks from 3 days to 365. |
| Share my week | Progress | A picture to share. "Only your counts and the muscles you trained. No weight, food or photos." |

## Profile and settings

| Feature | Where | What she sees |
|---|---|---|
| Edit profile | Profile, Edit | Name, age, height, weight, goal, daily activity, experience, equipment, preferred workout days and eating style. |
| Daily targets | Profile, Adjust | "Recommended" or "Custom", with a plain note on how the numbers were worked out. |
| Units | Profile | Pounds and feet, or kilograms and centimetres. "Switching back and forth loses nothing." |
| Sounds | Profile | "A soft chime when a rest is over." |
| Calendar reminders | Profile | Adds her workout days to her phone's own calendar at a time she picks. "Nothing leaves your phone." |
| Back up & restore | Profile | "Save a copy of your profile, diary, workouts and progress, so a lost or new phone never means starting over." |
| Tell us what to improve | Profile | A note she sends herself, by message. "Kindstart does not send this anywhere by itself." |
| About Kindstart | Profile | Why it exists, how the food scanner works, and where her data lives. |
| Privacy | Profile | In short plain sentences, with a count of what is saved on the phone. |
| Erase all data | Profile | Removes everything from the phone, after asking. |
| Light and dark | Profile, Appearance | "Match my phone", "Light" or "Dark". The choice is saved on this phone. The phone's larger text setting is supported too. |
| Works offline | Everywhere | Once opened, everything except the Premium features below works with no connection. |

## Premium

Everything above is free and stays free. Premium adds the things that need an AI to help. Purchases are not open yet; the app says "Subscriptions open soon."

| Feature | Where | What she sees |
|---|---|---|
| Scan a meal | Home, and Nutrition, Add food | She takes a photo and gets an estimate of what is on the plate. "The AI makes an estimate. You check it before it's saved." Up to 20 a day. |
| Describe it | Add food | She types what she ate in her own words, for example "two eggs, toast and a coffee", and checks the result before saving. |
| Read a label | Add food | A photo of a nutrition label becomes a food in My foods. |
| Ask Kindstart | Home | "A kind answer about workouts, food, or restarting." It knows her goal and her go-easy spots. |
| Your week, in words | Home, each Monday | A short note about her week and one small change she can accept or leave. |
| A plan that adjusts | Home | After "How hard did that feel?", the plan eases or builds a little, says why in one line, and offers Undo. |
| What can I make? | Nutrition | "Tick what you have at home", or take a photo of the fridge, and see which recipes fit and what is still needed. |
| Your Premium | Profile | What she used this month, what is included, and "Cancel anytime in two taps". "Everything that was free stays free." |
| Share Kindstart with a friend | Your Premium | A one-time code to send to a friend, up to 3 (once friend codes are open). |

## Account (optional, switched on by the owner at launch)

| Feature | Where | What she sees |
|---|---|---|
| Sign in with her email | Profile | No password. "We'll send a 6-digit code. New here? This creates your account." |
| Backup and a second phone | Profile | Her diary, workouts and weigh-ins are kept safe and joined up across phones. Premium and the daily streak follow the account. |
| Delete account | Profile | Erases the backup after a code sent to her email. The data on her phone stays. |

## Privacy, in the app's own words

- "Your diary, workouts, weight and photos are saved on this phone. Nobody else can see them."
- "Sent out only if you choose: a photo you scan (to guess the meal), or a backup if you sign in."
- "Never sold, and never shown to anyone else."
- No adverts anywhere.

## Honest limits

- Calories and AI results are estimates. She can always edit them.
- Food values are typical averages, not brand-specific.
- The exercise demos are cartoons, not videos. The video button opens a YouTube search.
- Recipe videos are other people's YouTube videos of a similar dish, picked by hand. They need a connection.
- Kindstart is a wellness app, not medical advice. "Talk to your doctor before starting a new exercise or eating plan."

## For the App Store listing: short lines that are all true today

- Gentle strength workouts with a cartoon for every move, and an easier version of each one.
- 152 exercises and 11 step-by-step programs, from chair-only to dumbbells.
- A food diary with over 1,000 foods and a barcode scanner.
- 201 easy meal ideas with beginner recipes, Cook mode and one shopping list for the week.
- Kind progress tracking: weight, measurements, photos, personal bests and badges.
- Large text, big buttons, light and dark, and it works offline.
- Your data stays on your phone. No adverts.
