# Recipes that need our own video

A recipe goes here only when no suitable YouTube video exists. Each entry needs a ready-to-film script. The owner's local Claude session makes the video with Higgsfield and saves it as `media/recipes/<id>.mp4`.

**How to look before adding a recipe here:** the WebSearch tool does not index YouTube well, so "WebSearch found nothing" is not enough. Search YouTube itself: open `https://www.youtube.com/results?search_query=<dish>+recipe` (in a browser, or fetch the page and read the video ids from it), pick a real cooking demonstration of 2 to 14 minutes, and confirm the id with the oEmbed endpoint. Only if that finds nothing suitable does the recipe belong in this file.

Searched 2026-12-06 (YouTube searched directly, R3): no clear demonstration of these two very simple snacks from an established channel. Each script is ready to film (about 25 seconds of presenter intro, then 4 shots). Do not generate anything in the cloud job. These are very short snacks, so the owner may decide they do not need a video at all (30 seconds of video cost about 75 credits on 2026-12-05).

## s3: Greek yogurt and a handful of almonds
- **Intro (20-25 s, spoken):** "Hi, I'm going to show you the easiest high-protein snack there is: Greek yogurt with almonds. You do not need any cooking skill. It takes one minute, and I will tell you exactly what to do. Let's start with what you need."
- **Ingredient line-up shot:** A tub of plain nonfat Greek yogurt, a small bowl of almonds, a bowl and a spoon.
- **Key shots:**
  1. Close-up: reading the tub label to show the word "plain". Say: choose plain, not flavored.
  2. Spooning three-quarters of a cup of yogurt into a bowl. Say the amount out loud.
  3. Counting about 12 almonds into the palm of a hand and sprinkling them on top.
  4. Finished bowl. Say: eat it right away so the almonds stay crunchy; add a little honey if you want it sweeter.

## s6: Protein shake and a banana
- **Intro (20-25 s, spoken):** "Hi, I'm going to show you a quick snack for after a workout: a ready-made protein shake and a banana. You do not need any cooking skill. It takes one minute, and I will tell you exactly what to do. Let's start with what you need."
- **Ingredient line-up shot:** A cold bottle of ready-made protein shake and one banana on a counter.
- **Key shots:**
  1. Showing the date on the bottle and saying to keep the shake cold.
  2. Shaking the bottle hard for 10 seconds, then opening it.
  3. Peeling the banana from the top down.
  4. Pouring the shake into a glass next to the banana. Say: that is the whole recipe; if you want it thicker, blend them with a few ice cubes.

## Resolved
- 2026-12-06: b1, b4, b6, b7, b8, l2, l3, l4 were listed here after a WebSearch-only look. A direct YouTube search found a suitable video for every one; ids verified with oEmbed and saved in `js/data/recipes-deep.js`. No video was generated and no credits were spent.
