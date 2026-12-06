# Recipes that need our own video

A recipe goes here only when no suitable YouTube video exists. Each entry needs a ready-to-film script. The owner's local Claude session makes the video with Higgsfield and saves it as `media/recipes/<id>.mp4`.

**How to look before adding a recipe here:** the WebSearch tool does not index YouTube well, so "WebSearch found nothing" is not enough. Search YouTube itself: open `https://www.youtube.com/results?search_query=<dish>+recipe` (in a browser, or fetch the page and read the video ids from it), pick a real cooking demonstration of 2 to 14 minutes, and confirm the id with the oEmbed endpoint. Only if that finds nothing suitable does the recipe belong in this file.


_None right now._

## Resolved
- 2026-12-06: s3 (Greek yogurt and almonds) and s6 (protein shake and a banana) had no suitable YouTube video. The owner asked for our own videos: 30-second AI-presenter clips made with Higgsfield from the scripts that were here, saved as media/recipes/s3.mp4 and s6.mp4. Credits: s3 210 (Higgsfield ran Seedance instead of the quoted MAGI-2; 105 came back as cashback, so 105 net), s6 75 (re-encoded from 1080p to 720p to stay under 15 MB).
- 2026-12-06: b1, b4, b6, b7, b8, l2, l3, l4 were listed here after a WebSearch-only look. A direct YouTube search found a suitable video for every one; ids verified with oEmbed and saved in `js/data/recipes-deep.js`. No video was generated and no credits were spent.
