// E5.1: one chosen, checked demo video per exercise (optional).
// Shape: VIDEOS[exerciseId] = { id: '<11-char YouTube id>', channel: '<channel name>', checked: 'YYYY-MM-DD' }
// A missing entry means the exercise keeps the "Watch a real-person video" search link.
// Add an entry only after the video was opened and confirmed public and embeddable; write "not confirmed"
// rather than guess. Run `node tools/check-exercise-videos.mjs` to re-check every id.
// All 152 picked 2026-12-29 (owner asked; picked on the owner's side): YouTube search, trusted channels first (hospitals,
// physical therapists, NASM, NIH National Institute on Aging, Mayo Clinic, Howcast, ScottHermanFitness, Bodybuilding.com),
// clickbait titles skipped, short demos preferred; every id passed YouTube oEmbed (public and embeddable) the same day.
// 2026-12-31: week-1 moves for every track spot-checked by title, length and thumbnail; plank (8 min), pull-up and deadlift
// (clickbait thumbnails) swapped for short, plain demos.
// Channel names, then one "exerciseId videoId channelNumber" line per exercise (kept compact for the size budget).
const CH = ['Howcast', 'Margaret Martin, Physical Therapist', 'Bodybuilding.com', 'LIVESTRONG', 'PureGym', 'National Academy of Sports Medicine (NASM)', 'Live Lean TV Daily Exercises', 'ScottHermanFitness', 'Runna', 'Buff Dudes', 'Physical Therapy 101', 'Buff Dudes Workouts', 'SilverSneakers', 'Men\'s Health', 'Children\'s Hospital Colorado', 'LivestrongWoman', 'Focus Physical Therapy', 'MedStar Health', 'Muscle & Strength', 'Vanderbilt University', 'Renaissance Periodization', 'California Department of Public Health', 'Coury & Buehler Physical Therapy', 'Vernon Health', 'MassGeneralHospital', 'National Institute on Aging', 'NHS Ayrshire & Arran', 'Vive Health', 'AskDoctorJo', 'Associated Bodywork & Massage Professionals | ABMP', 'Therapeutic EDGE', 'Michelle Kenway', 'Anti-Fragile Physical Therapy', 'Don Kelly Pain Relief - Physical Therapy & Acupuncture Clinic', 'Health e-University', 'Husky Orthopaedics', 'Mayo Clinic', 'Nuffield Health', 'Physique Development', 'Baptist Health', 'Cosnett Training Systems', 'CrossFit', 'Squat University', 'Alan Thrall (Untamed Strength)', 'eHowFitness', 'BPI Sports', 'TurnFit - Vancouver Personal Trainers', 'Mind Pump TV', 'SIU Rec Center', 'Girls Gone Strong | Women\'s Health & Fitness', 'Tiger Fitness', 'Seriously Strong Training', 'Sean Nalewanyj', 'MenoMojo', 'Colossus Fitness', 'ChadMollickDotCom', 'FitnessFAQs'];
const CHECKED = '2026-12-29';
const LIST = `crunch MKmrqcoCZ-M 0
reverse-crunch 7rRWy7-Gokg 0
plank pvIjsG5Svck 14
dead-bug 4XLEnwUr1d8 2
bicycle-crunch 9FGilxCbdz8 3
leg-raise l4kQd9eWclE 0
side-plank NXr4Fw8q60o 0
russian-twist 99T1EfpMwPA 4
bird-dog ZdAHe9_HeEw 5
mountain-climber AJsk1SP1q4w 6
db-chest-press VmB1G1K7v94 7
pushup JyCG_5l3XLk 0
chest-fly Nhvz9EzdJ4U 4
incline-press hChjZQhX1Ls 7
machine-chest-press xUm0BiZCWlQ 7
shoulder-press 0JfYxMRsUCQ 2
lateral-raise 3VcKaXpzqRo 7
front-raise -t7fuZ0KhDA 7
reverse-fly 3MKmYlhxgOo 8
arnold-press 6Z15_WdXmVw 9
band-pull-apart osRimvxXlKQ 10
bicep-curl ykJmrZ5v0Oo 0
hammer-curl zC3nLlEvin4 7
concentration-curl Jvj2wV0vOYU 7
tricep-extension -Vyt2QdsR7E 7
tricep-pushdown 2-LAMcpzODU 7
bench-dip 0326dy_-CzM 3
kickback 6SS6K3lAwZ8 7
wrist-curl qMtmHwaCmYI 7
farmer-carry NH7Xv-7NQNQ 11
lat-pulldown AOpi-p0cJkc 12
seated-row xQNrFHEMhI4 2
db-row roCP6wCXPqo 13
assisted-pullup B_VkNQS5YLs 5
superman J9zXkxUAfUA 14
back-extension ph3pddpKzzw 3
shrug cJRVVxmytaM 7
face-pull eTCBSFlCJ_s 5
glute-bridge SKOMwg1JLrU 5
hip-thrust SEdqd1n0cvg 7
donkey-kick SJ1Xuz9D-ZQ 15
clamshell K9qytmsQVu0 16
squat RClKKQqsvXA 11
goblet-squat nfX7IFK9UNI 5
lunge MxfTNXSFiYI 17
leg-press W1SD96lrudY 18
rdl FQKfr1YDhEk 7
step-up 7AtIjR-QqVA 2
leg-extension YyvSfVjQeL0 7
leg-curl MAbThtU8Sis 19
wall-sit aKBxiKs9n8A 6
calf-raise -M4-G8p8fmc 0
sumo-squat 4eDJa5MnAmY 20
side-lunge R8jArZG2J6Q 6
kb-swing YSxHifyI6s8 13
cat-cow vuyUwtHl694 21
hip-flexor-stretch ljCDEb_MIto 22
chest-opener fKrrITz4zRc 23
hamstring-stretch u55F2jOzBVI 24
single-leg-balance 7SF7AYh2_Yw 22
heel-to-toe-walk z_GKdFf3qv4 25
sit-to-stand 0FkRr45YeEQ 26
wall-angels 1UU4VvklQ44 27
ankle-circles mzTQGYGI0Ng 28
childs-pose _ZX_zTOBgp8 5
thread-the-needle M8-bBGOilms 29
standing-march bTS2X1vf2sA 30
pelvic-floor-lift XjImclS9IbI 31
pelvic-tilt lTX15Qk1xTM 3
chin-tuck u8C5LgpK3r4 32
wall-stand Tv7ZH2iFEpI 33
wall-pushup 8LCCE-nNaUs 34
counter-pushup GDTFPZFz960 35
knee-pushup WcHtt6zT3Go 36
chair-dip 6kALZikXxLc 0
arm-circles 3STTSi_jdHk 37
standing-y-raise lXp16YozXgk 38
towel-curl RVbYKwWwauU 39
prone-y-lift 7NaNt-txiqc 40
barbell-back-squat -bJIpOq-LWk 5
front-squat uYumuL_G_V0 41
bench-press gRVjAtPip0Y 9
incline-bench-press SrqOu55lrYU 7
deadlift r4MzxtBKyNE 13
sumo-deadlift pfSMst14EFk 20
overhead-press wJlKUo2-P4o 43
barbell-row RQU8wZPbioA 43
pull-up XB_7En-zf_M 56
chin-up pspXcUhoygA 44
parallel-bar-dips U7HeutDqS_w 6
barbell-hip-thrust SEdqd1n0cvg 7
ez-bar-curl zG2xJ0Q5QtI 7
skull-crushers d_KZxkY_0cM 7
close-grip-bench-press nEF0bv2FW94 7
cable-fly Iwe6AmxVf7o 7
cable-lateral-raise lq7eLC30b9w 20
pec-deck FDay9wFe5uE 20
hack-squat 0tn5K9NlCfo 2
bulgarian-split-squat 2C-uNgKwPLE 7
walking-lunge r49nFlyDvTc 36
seated-calf-raise JbyjNymZOt0 3
t-bar-row j3Igk5nyZE4 7
chest-supported-row tZUYS7X50so 20
single-arm-cable-row _z5NMUxkxxw 45
straight-arm-pulldown wcVDItawocI 2
preacher-curl sxA__DoLsgo 20
cable-curl rfRdD5PKrko 46
overhead-cable-triceps-extension fYqswDVbJDg 7
hanging-leg-raise hdng3Nm1x_E 7
ab-wheel rqiTPdK1c_I 47
cable-crunch 3qjoXDTuyOE 2
landmine-press 1G-_FTEkoNw 9
good-morning 5Xj6XUa77qc 7
glute-kickback-machine WhtxQnm4254 48
hip-abduction-machine G_8LItOiZ0Q 4
incline-db-press hChjZQhX1Ls 7
db-bench-press U2wKgoUAEMo 49
lying-leg-curl jxctD6fL_FQ 2
decline-bench-press LfyQBUKR8SE 7
barbell-rdl 7j-2w4-P14I 37
rack-pull nE5QAlMawi4 50
trap-bar-deadlift a7sQPZsmxvA 51
pendlay-row Weu9HMHdiDA 7
seal-row VVszOSg4jWs 52
inverted-row KOaCM1HMwU0 20
neutral-grip-pulldown lD7kUhsYO3Y 53
machine-shoulder-press Wqq43dKW1TU 7
machine-row GZbfZ033f74 7
smith-squat AHnX-aimA4E 7
smith-bench-press z_r6hDOYtO0 7
reverse-lunge SXYrUTUwFoc 47
barbell-lunge R-g5yPNYv2k 2
incline-db-curl soxrZlIl35U 7
spider-curl CITtSuda0Fg 7
reverse-curl nRgxYX2Ve9w 0
zottman-curl ZrpRBgswtHs 7
rope-hammer-curl 1Quc_tOv97I 7
db-skull-crusher ir5PsbniVSc 7
diamond-pushup J0DnG1_S92I 7
decline-pushup SKPab2YC8BE 7
hanging-knee-raise l7OroezzX9k 8
decline-situp QhGU5cmNZds 7
cable-woodchop pAplQXk3dkU 7
pallof-press _2xWmYNnFS8 54
barbell-shrug 9xGqgGFAtiM 2
upright-row amCU-ziHITM 7
push-press iaBVSJm78ko 41
db-pullover 5YStMv6m2g8 18
standing-calf-raise-machine k67UjgvJdEk 55
hip-adduction-machine GmRSV_n2E_0 7
reverse-pec-deck dC7jhEk-29A 54
seated-leg-curl ELOCsoDSmrg 7`;
export const VIDEOS = Object.fromEntries(LIST.split('\n').map((l) => { const [ex, id, c] = l.split(' '); return [ex, { id, channel: CH[+c], checked: CHECKED }]; }));

export function videoFor(ex) {
  const v = ex && VIDEOS[ex.id];
  return v && /^[A-Za-z0-9_-]{11}$/.test(v.id) ? v : null;
}

export function embedUrl(v) {
  return 'https://www.youtube-nocookie.com/embed/' + v.id + '?rel=0&playsinline=1';
}
