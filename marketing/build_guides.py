import os, html
G = [
("strength-training-for-women-over-50","Strength training for women over 50: a simple start","Why lifting is worth it at any age, how often to do it, and an easy first week.",
 [("Why strength matters","Muscle naturally shrinks a little each decade unless we ask it to work. Strength training is how we ask. Regular practice may help with everyday things like carrying groceries, climbing stairs and getting up from the floor. It is never too late to begin."),
  ("How often","Two days a week is a great start. Leave a rest day between sessions so your muscles can recover. Three days is plenty for most people later on."),
  ("What to do","Pick one move for each big area: a squat or sit-to-stand for legs, a push (wall or counter push-up), a pull (a row with a light band or dumbbell), and a core move like a dead bug. Do 2 sets of 8 to 10 times each."),
  ("How heavy","Choose a weight where the last two times feel challenging but your form stays smooth. If you can do 12 easily, go a little heavier next time. If it hurts, go lighter or pick an easier version."),
  ("A first week","Day 1: sit-to-stand, wall push-up, band row, dead bug. Day 2 (two or three days later): glute bridge, step-back, shoulder press with light weights, side plank on your knees. Walk on the other days if you like.")]),
("protein-after-50","Protein after 50: how much and easy ways to get it","Plain advice on protein, with simple food ideas and no math required.",
 [("Why protein","Protein helps your body keep and build muscle, especially when you are also doing some strength training. Many people eat less of it than they need as they get older."),
  ("How much","A common guideline for active adults is around 1.0 to 1.2 grams per kilogram of body weight each day (about 0.5 grams per pound). Some people are told to eat more. Your doctor or a dietitian can give advice for your health, especially if you have kidney problems."),
  ("Spread it out","Aim for a serving at each meal rather than one big dinner. A serving might be 20 to 30 grams."),
  ("Easy ideas","Greek yogurt with berries. Eggs on toast. Cottage cheese with fruit. A can of tuna or salmon. Lentil soup. Tofu stir fry. A small handful of nuts. A protein shake if you like them."),
  ("Do not stress","Close is good enough. Tracking for a few days can show you where you usually land, then you can add one protein food where it is easy.")]),
("exercises-kind-to-knees","Exercises that are kind to your knees","Gentle strength moves that build support around sore or sensitive knees.",
 [("Start gently","Strong muscles around the knee can take some load off it. The goal is steady, comfortable movement. A little muscle effort is fine. Sharp pain is a sign to stop."),
  ("Good choices","Sit-to-stand from a firm chair. Glute bridges. Side-lying leg lifts. Standing hamstring curls holding a counter. Step-ups on a low step. Wall sits for a few seconds, only as deep as feels comfortable."),
  ("What to ease off","Deep lunges, jumping and twisting on a planted foot can bother some knees. You can swap them for the gentler moves above."),
  ("Form tips","Keep your knees in line with your toes. Press through your whole foot. Move slowly on the way down."),
  ("When to ask","If your knee swells, locks, gives way or hurts at night, check with your doctor or a physical therapist before you continue. This guide is general information, not medical advice.")]),
("beginner-dumbbell-workout-at-home","A beginner dumbbell workout at home","One 25 minute full body routine you can do with one or two light dumbbells.",
 [("What you need","A pair of light dumbbells (start with 2 to 5 pounds, or 1 to 2 kilograms), a chair and a little floor space. Water bottles work too."),
  ("Warm up","Walk in place and roll your shoulders for two minutes."),
  ("The routine","Do each move for 10 times, then go to the next. Repeat the whole round 2 times. Goblet squat. Bent-over row. Overhead press. Glute bridge. Bicep curl. Dead bug."),
  ("Rest","Rest as long as you need between moves. Sip some water."),
  ("Make it progress","When all 10 feel easy in both rounds, add a few more or use slightly heavier weights.")]),
("exercising-in-menopause","How to start exercising in menopause","Wellness tips for moving more during this stage, without promises or pressure.",
 [("A note first","Everyone's experience is different, and this is not medical advice. If you have questions about symptoms, your doctor is the best person to ask."),
  ("Why move","Regular activity may help with mood, sleep, bone strength and energy. Strength work is especially useful for muscles and bones."),
  ("Keep it doable","Short sessions count. Ten minutes of movement is a real win. On rough days, a walk or some gentle stretching is enough."),
  ("Stay comfortable","Wear layers you can remove. Keep water close. Choose a cool room if you can."),
  ("Be kind to yourself","Energy goes up and down. Plan flexible days instead of rigid ones, and skip the guilt.")]),
("better-balance-exercises","Better balance exercises you can do at home","Simple standing moves that practise steadiness. Hold a counter for safety.",
 [("Why balance","Balance is a skill, and skills improve with practice. A few minutes a day may help you feel steadier on stairs and uneven ground."),
  ("Safety first","Stand next to a sturdy counter or wall. Wear flat, comfortable shoes or go barefoot on a non-slip floor."),
  ("Five moves","Weight shifts side to side. Standing on one leg for up to 20 seconds. Heel-to-toe walking. Standing march. Sit-to-stand with no hands."),
  ("How often","A few minutes most days works better than a long session once a week."),
  ("Progress slowly","When a move feels easy, let go of the counter with one finger, then two. If you feel unsteady, go back a step.")]),
("steps-vs-strength","Steps or strength training: which matters more?","You do not have to pick. Here is how each helps and how to fit both in.",
 [("Walking","Walking is easy to start, good for your heart and mood, and nearly free. Most people do well aiming for a number they can reach, then adding a little."),
  ("Strength","Strength training builds muscle and supports your joints. Walking alone does not do this as well."),
  ("Both is best","Two short strength sessions a week plus regular walks covers a lot. If you have to choose a first habit, choose the one you will actually do."),
  ("A simple plan","Walk after a meal. Do strength on two non-consecutive days. Rest on at least one day."),
  ("Keep score kindly","Count what you did, not what you missed.")]),
("realistic-calorie-tracking","Realistic calorie tracking without the stress","How to log food in a way that helps and does not take over your day.",
 [("What tracking is for","Tracking is a way to notice, not a test to pass. A few days of honest logging can show patterns."),
  ("Estimates are fine","Calorie numbers on labels and in apps are estimates. Aim for close, not perfect."),
  ("Easy habits","Log right after you eat. Use saved meals for the things you eat often. Scan the barcode on packaged foods. Take a photo of a meal for a quick estimate and then edit it."),
  ("Take breaks","You can track for a week, then stop for a few. Weigh yourself only if it is helpful to you."),
  ("Talk to a professional","If you have a health condition, or counting food makes you anxious, ask your doctor or a registered dietitian what is right for you.")]),
]
CSS="""<style>:root{--bg:#F6F3EE;--ink:#1E2925;--ink2:#44514C;--sage:#4F7F6E;--sage-d:#3B6556;--soft:#E4EEE9}@media(prefers-color-scheme:dark){:root{--bg:#1C1A17;--ink:#F3EEE7;--ink2:#C9CFCB;--sage:#7FB09E;--sage-d:#9CC8B7;--soft:#25302B}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:19px/1.6 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}.w{max-width:640px;margin:0 auto;padding:20px 20px 40px}a{color:var(--sage-d)}h1{font:600 2rem/1.2 Georgia,serif;margin:12px 0}h2{font:600 1.35rem Georgia,serif;margin:28px 0 6px}p{color:var(--ink2);margin:0 0 12px}.brand{font:700 1.1rem Georgia,serif;letter-spacing:.14em;text-decoration:none}.cta{display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:999px;background:var(--sage);color:#fff;font-weight:700;text-decoration:none;margin:24px 0}.box{background:var(--soft);border-radius:22px;padding:16px 20px;margin-top:28px}.small{font-size:.9rem}ul.l{padding-left:20px}ul.l li{margin:8px 0}@media(max-width:420px){h1{font-size:1.7rem}}</style>"""
def page(slug,title,desc,secs):
    body="".join(f"<h2>{html.escape(h)}</h2><p>{html.escape(t)}</p>" for h,t in secs)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)} | FORMA</title><meta name="description" content="{html.escape(desc)}"><link rel="canonical" href="https://kleinstephen843-jpg.github.io/forma/guides/{slug}.html"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="https://kleinstephen843-jpg.github.io/forma/marketing/og.png"><link rel="icon" href="../icons/icon.svg">{CSS}</head><body><div class="w"><a class="brand" href="../welcome.html">FORMA</a><h1>{html.escape(title)}</h1><p>{html.escape(desc)}</p>{body}<a class="cta" href="../?src=guide-{slug}">Make my free plan</a><div class="box small"><b>Good to know.</b> This guide is general wellness information, not medical advice. Talk to your doctor before starting a new exercise program or changing how you eat.</div><p class="small" style="margin-top:20px"><a href="./">More guides</a> · <a href="../privacy.html">Privacy</a></p></div></body></html>"""
os.makedirs("guides",exist_ok=True)
for g in G: open(f"guides/{g[0]}.html","w").write(page(*g))
idx="".join(f'<li><a href="{g[0]}.html"><b>{html.escape(g[1])}</b></a><br><span class="small">{html.escape(g[2])}</span></li>' for g in G)
open("guides/index.html","w").write(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guides | FORMA</title><meta name="description" content="Plain, kind guides on strength, protein, balance and calories."><link rel="icon" href="../icons/icon.svg">{CSS}</head><body><div class="w"><a class="brand" href="../welcome.html">FORMA</a><h1>Guides</h1><p>Plain, kind advice you can use today.</p><ul class="l" style="list-style:none;padding:0">{idx}</ul></div></body></html>""")
