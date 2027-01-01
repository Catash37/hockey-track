# Hockey Track v1.9.8 — aerobic run progression

## Upgrade
1. Sync from your existing version and export a JSON backup (More → Review / Export).
2. Extract the ZIP; replace the existing GitHub Pages application files at repository root. No database or Garmin Edge Function changes, no reset.
3. Refresh/reopen the PWA until you see V1.9.8. Once synced, the 15 BASE profiles are automatically added to your existing library. If missing, use More → Library → Restore missing aerobic run profiles. Do not manually import the bundled optional JSON unless needed (the identical profiles are skipped).
4. On Schedule, select a BASE profile for your additional coach-approved easy aerobic session. The activity remains Running; the schedule pill says Aerobic run, with Cardio weekly credit. The actual session contributes to Structured Cardio, not the prescribed Running/RTR gauge. No automatic additions to the weekly preset, no forced progression, no changes to existing targets or historical records.

## Selectable progression
This is an original menu inspired by walk/run programmes, not a fixed calendar or medical prescription. Stage selection and progression depend on the agreed cumulative impact allowance, symptoms and recovery, including in the following day. One additional run per week only where agreed; maintain the existing prescribed RTR sessions. Take a smaller stage, repeat it or use off-feet aerobic conditioning instead when appropriate. Easy conversational effort, not speed chasing. 10 km/h (6:00/km) and 1% incline are optional examples, not requirements or proof of lower knee load. All sessions have five minutes of comfortable walking before and after the main block. Walk breaks in the repeated blocks are included in total planned duration.

| Profile | Main block (min) | Jogging (min) | Session min |
| --- | --- | ---: | ---: |
| BASE01 | 6 × Easy jog 1 min / walk 1.5 min | 6 | 25 |
| BASE02 | 4 × Easy jog 2 min / walk 2 min | 8 | 26 |
| BASE03 | 5 × Easy jog 2 min / walk 1.5 min | 10 | 27.5 |
| BASE04 | 4 × Easy jog 3 min / walk 1.5 min | 12 | 28 |
| BASE05 | 3 × Easy jog 5 min / walk 2 min | 15 | 31 |
| BASE06 | 2 × Easy jog 8 min / walk 2 min | 16 | 30 |
| BASE07 | 2 × Easy jog 10 min / walk 2 min | 20 | 34 |
| BASE08 | 1 × Easy jog 15 min / walk 2 min + 1 × Easy jog 5 min | 20 | 32 |
| BASE09 | 1 × Easy jog 20 min | 20 | 30 |
| BASE10 | 1 × Easy jog 25 min | 25 | 35 |
| BASE11 | 1 × Easy jog 30 min | 30 | 40 |
| BASE12 | 1 × Easy jog 33 min | 33 | 43 |
| BASE13 | 1 × Easy jog 36 min | 36 | 46 |
| BASE14 | 1 × Easy jog 39 min | 39 | 49 |
| BASE15 | 1 × Easy jog 42 min | 42 | 52 |

BASE11 is the 30-minute / illustrative 5 km continuous-run benchmark at 10 km/h. BASE12–15 are optional extensions, ending at 42 minutes / illustrative 7 km. Choose lower pace if needed; do not force distance. 
### Exposure and Garmin
- Selectable in the session library, schedule and logging. Profiles estimate completed prescribed easy jogging minutes; actual HR zones, intensity, duration and RPE use logged values. Adjust reps/actual time as needed rather than assuming all blocks completed.
- Garmin treadmill activities still match Running. The recorded whole-session distance is preserved in Garmin metadata and shown on the activity card, with a warning it can include walks. Enter actual run-only distance manually if known; unknown remains blank. Measured or estimated mechanical fields remain associated with the running activity; no fabricated speed, distance, HR, braking or COD repetitions.
- Scheduled and completed BASE sessions count once in the structured cardio slot; they never substitute for a prescribed RTR session. Existing off-feet recommendations remain off-feet, no automatic selection of a BASE stage, no missed impact make-up. Recovery hold still recognises BASE as impact, even though categorised as cardio for adherence.
- No other requested v1.10/v2.0 features are part of this focused build.

## Verification
71 automated regression/unit checks passed, including profile seed and re-seed, exposure bookkeeping, planning/adherence, Garmin treadmill matching, distance source handling and recovery holds; mock Supabase upgrade, retry and preservation of existing data passed. All JS syntax checked. Mobile browser smoke test could not launch because the Chromium binary is missing in this environment. Real iPhone, live Garmin and Supabase end-to-end behaviour remain unverified.
 
---

# Hockey Track v1.9.7 — Rest days on Home + measurable strength targets

## Upgrade directly from v1.9.5 or v1.9.6
1. Sync and take the usual JSON backup (More → Review).
2. Extract this ZIP and replace the existing GitHub Pages application files at the repository root. No database changes, SQL, Garmin changes, new secrets or baseline reset.
3. Reopen and refresh until the header displays V1.9.7. You can skip installing v1.9.6.

## Changes
- Today’s training now shows the scheduled full rest day when it is valid (no active training plan or logged training on that date). Expand Complete rest day to use the same optional habits, recovery boots, wellbeing activities, completion and first-completion photo prompt as Schedule. Already completed rest days show Completed, allow review/edit, and retain the private photo. No training load or additional workout record. The card follows today even when another week is selected, and respects the existing Today's training visibility preference.
- Includes all quick milestone logging from v1.9.6. Original seated hamstring curl goal: 25 kg, 3 × 12 bilateral reps, controlled lowering with the same tolerated machine setup. Original lateral Smith step-down goal: 15 cm height, 4 × 8 per side, with suitable load and controlled tolerated range. Slider goal remains controlled 5-second lowering, 3 × 3 per side, with the lowering time entered at achievement. These are the discussed milestones, not a prescription to progress regardless of tolerance.
- On upgrade, only the original untouched goals are updated where the saved baseline/setup is comparable. Custom goals, paused exercises, achievements, baseline data, monthly review and existing priorities are retained. If your saved setup differs, edit the goal under Strength → Programme. All new baseline setups receive the revised targets.
- A remote update does not close the expanded Home rest form during automatic sync; manually refreshing still asks before discarding unsaved form entries.

## Verification
65 automated regression/unit checks, JavaScript syntax and mock Supabase upgrade, retry and open-rest-form refresh protection passed. Live browser/iPhone or real Supabase/Garmin requests were not tested. Test the Home rest card on an actual scheduled rest day: expand the checklist, complete without selecting any options if desired, and skip or add a photo. Schedule and Home should show the same completed rest day.

---

# Hockey Track v1.9.6 — quick milestone achievements

## Upgrade from v1.9.5
1. Sync and take the usual JSON backup (More → Review).
2. Replace the app files in your existing GitHub Pages repository with the files at the root of this ZIP. No SQL, new secrets, Garmin changes or baseline reset.
3. Reopen the app and refresh until its header shows V1.9.6.

## Changes
- Home strength priorities now have a large, accessible checkbox and a short explanation of each focus. Tapping the checkbox opens the achievement form; cancelling or entering an invalid result leaves the milestone outstanding.
- Home and More → Strength share the same achievement form. Enter actual weight, step height/range where relevant, sets/reps, optional technique/hold details, equipment and how the effort felt. Weight and height are not prefilled with guesses. Sets/reps default to the goal and must be confirmed. A saved achievement retains the existing baseline and monthly snapshot, records actual performance, rotates focus, and celebrates with confetti.
- For a comparable, comfortable numeric achievement, the next target is the actual achieved value (at least the current goal) plus the existing increment, only if accepted. Changed equipment/range, quality targets, recovery-limited or challenging achievements do not automatically increase load. Old milestone history and programme settings remain intact.
- Prevent automatic cloud replacement during an open strength dialog, and reject saving a stale/already completed goal.

## Verification
59 local regression/unit checks (including Home checkbox wiring, actual result validation, achievement save, duplicate/stale target rejection, rotation, and baseline preservation), JavaScript syntax and mock Supabase upgrade/retry all passed. Live browser/iPhone and real Supabase/Garmin were not tested. After deployment, try opening a Home checkbox and cancelling; the milestone should remain outstanding. Only record genuine achievements.

---

# Hockey Track v1.9.5 — strength development + recovery and exposure improvements

## Upgrade from v1.9.2, v1.9.3 or v1.9.4
1. Open Hockey Track and wait until all changes are synced. Back up via More → Review → JSON backup.
2. Extract this ZIP and replace the app files at the root of the existing GitHub Pages repository. Include the two new scripts, `strength.js` and `v195.js`; keep existing Supabase configuration and data. **Do not rerun setup.sql, delete data, or replace the existing Garmin Edge Function.** No migration SQL or new secrets.
3. Commit the change, wait for Pages deployment, then reopen the home-screen app and refresh until the header displays V1.9.5.
4. Verify existing logs, photos, Garmin links, and schedule. Open Home → Add your baselines (or More → Strength). Review the preloaded December baselines, correct equipment/load conventions or working sets, then confirm the rows you know. No testing session required.
5. First monthly review is the end of the baseline month (31 January if saved on 1 January). Subsequent reviews are due at the end of the month following the last review; the actual dates and snapshots remain in history.

## Included
- All v1.9.3 and v1.9.4 rest-day completion, optional private photos, and optional wellbeing menu changes. Recovery boots added as an optional habit; no training load or recovery score.
- New POOL04 — 50-minute deep-water aerobic base. The existing POOL01 35-minute profile and shallow-water recovery remain; the new profile seeds once on upgrade. It can be added manually under More → Library if needed. Completed purposeful deep-water aerobic work counts recorded duration rather than being capped by the original profile. Actual HR exposure remains separate.
- Completed reps above prescription alone no longer make an activity Modified. Reduced reps, explicit changes, or reduced completion still do. Green = completed; purple = modified; amber = in progress; red = outstanding; blue = planned.
- Mechanical phase and tournament exposure use existing saved Garmin/FIT experimental accel/decel/hard-decel counts where present, with reporting coverage and a source breakdown. Manual/device entries take precedence; profile estimates are fallback only. Hard decels are a subset, not an additional sum. New FIT raw event estimates require at least 90% one-second speed coverage; previous saved estimates with unknown one-second coverage are labelled legacy. Unavailable metrics remain unknown. Other activity sport types are not automatically assigned running event counts. No bulk historical reimport.
- Strength development: 29 preloaded DBSP exercise entries (including preparation and accessories), editable baseline confirmation, monthly reviews with sets/reps/weight/range/hold/equipment/notes, optional different sets/sides, and achievement history. No routine daily set logging; TeamBuildr remains the detailed lifting log. No forced dates or strength load conflation with conditioning.
- Up to three suggested focus milestones; based on hockey relevance, development opportunity, comparable progress, recent milestone activity, time since focus and phase. Hamstring representation when eligible, rotation after achievement, and manually editable goals for all exercises. A comfortable achievement with a specified numerical increment offers the next small milestone (e.g. RLESS 50 → 52.5 kg); accept or decline. Challenging or symptoms/limit responses do not automatically increase load. Quality milestones can be edited after coach review; other focus goals rotate in. Confetti honours reduced-motion preference. These are practical rules and user-confirmed milestones, not medical clearance or an AI-generated readiness prediction.
- Strength snapshots, goals, and achievements are included in the account backup and extended review export. Archive or edit exercises when your programme changes; prior snapshots remain intact.
- Cloud errors now distinguish timeout/unavailable connection and invalid responses, retain local data and retry; existing revision conflict protection stays active. Strength editing is protected from automatic cloud refresh. The original intermittent production error was not reproduced, so these are defensive improvements, not a confirmed diagnosis.

## Verification and release smoke test
Local JavaScript syntax, 52 regression/unit checks, mock Supabase cached-account upgrade and offline retry, plus both original RTR FIT files were checked. Chromium binary was unavailable in this workspace, so live browser/mobile interaction and real Supabase/Garmin requests were **not** verified here.
After deploying:
- [ ] Existing records/photos visible, sync banner normal.
- [ ] Tap planned rest → select any optional habits → complete; optional photo prompt (skip is fine).
- [ ] More → Library: POOL04 appears only once. Extended POOL01 log is green if not genuinely adjusted.
- [ ] Home → exposure → Mechanical: accel/decel rows show estimates where available and missing data as unknown.
- [ ] Confirm baselines; use More → Strength to view current priorities and all milestones. When a genuine milestone is completed, confirm it and review the proposed next target. Test confetti without inventing a result.
- [ ] Check that monthly review is due 31 January if baseline is saved 1 January; do not enter a dummy review just for testing.

---

# Hockey Track v1.9.4 — optional rest-day wellbeing menu

Upgrade by replacing the GitHub Pages files after your usual backup. No Supabase or Garmin changes.

- The Rest activity now has an expandable Wellbeing & lifestyle section: mental wellbeing, looking after future you, and enjoyment.
- Choose any or none of the 11 optional activities. They are prompts for enjoyable or restorative choices, not a checklist that must be finished. No scores, targets, required reflection, RPE or training-load contributions.
- Selections are saved by rest date alongside the existing five habits and photo. Existing rest data and photos are unchanged. The section opens automatically when reviewing saved selections.

---

# Hockey Track v1.9.3 — complete rest days and campaign memories

Upgrade by replacing the GitHub Pages files with this release (backup first). No database changes, Garmin changes or new storage setup are needed if the v1.9.2 photo setup is already working.

- Tap a planned rest day in Schedule. Complete it on or after its date, with optional sleep, fuelling, hydration, recovery time and gentle movement/mobility checkboxes. No habit is required to complete the day, and no training load is added.
- Explicitly completed rest days turn green and count toward the rest goal when still valid (planned rest and no training). Existing confirmed days and saved habits are preserved; old planned-only past dates can be completed retrospectively instead of being automatically marked complete. Future rest days cannot be completed early.
- The Recovery page links to today's planned rest day instead of displaying a separate habit form.
- Completing a rest day for the first time offers an optional photo and caption using the same private storage and photo prompt preference as session logging. Edit the habits or photos later from Schedule or History. Clearing a rest marker does not delete its memory. Gentle movement recorded as a habit is not a workout session.
- Rest memories and training memories are indexed together for the future campaign montage; the montage/video itself is not implemented in this update.

---

# Hockey Track v1.9.2 — recovery + compact schedule

## Upgrade (existing v1.9.1 installation)
1. Back up your training state via More → Review.
2. Replace the existing GitHub Pages app files with the files at the root of this ZIP (no new database setup). Keep the existing private Supabase state and deployed `garmin-import` Edge Function.
3. Refresh the app, including the installed home-screen version, and confirm the header says v1.9.2. Your session library and logs are kept.
4. Open More → Recovery (or Daily check-in). Sync Garmin recovery if needed. The daily action you already deployed provides sleep, sleep score, overnight HRV, resting HR, and current Body Battery, when available.
5. Optional: in Supabase Edge Functions → garmin-import → Code, insert `optional-setup/garmin-health-range.txt` inside the existing authenticated request handler, before the activity ID validation, after the existing health action. Deploy the updated function. Then select Import previous 28 days in Garmin recovery trends. The daily check-in works even without this step. See the official Garmin client: https://github.com/garmin/connect-personal-api-python/blob/main/src/garmin_personal_api/client.py .

## What has changed
- Optional photo-and-caption prompt after a new session is saved (including Garmin and field checklist logs). Skip without affecting the log, or attach a photo later. Toggle prompts under More → Session logging. All existing private photo storage permissions remain unchanged.
- Weekly schedule shows 7 days with tappable category pills and status dots. Tap an activity for its profile, recorded/prescribed details and existing actions; tap a day for all its sessions. Use + to plan on that date. The existing weekly preset can be previewed, saved or applied. Session counts represent scheduled or completed entries, excluding skipped sessions; the Home dashboard still tracks completed targets.
- Garmin recovery automatically checks when the app opens/resumes (hourly throttle, or after 15 minutes when entering check-in); manual Sync is also available. Disable auto sync in Garmin connection settings. If wearable sync is delayed or offline, values remain unavailable or retain their original observation time.
- Recovery uses the verified daily response fields `heartRate.restingValue` and `bodyBattery.latestValue`. Body Battery is a current Garmin observation at retrieval time, not a measurement timestamp or waking score. It is stored with that time and captured when the check-in is first saved. Existing snapshots do not change when Garmin refreshes; no timestamp is fabricated for older readings. Check-in sleep band is preselected only if empty; manual choices, notes and knee reports are preserved.
- Daily device observations do not create check-ins or override athlete-reported recovery advice. Missing values remain blank, and failed sources do not erase existing observations.
- Optional history uses three range calls and joins records by calendar date, for the previous 28 days. Historical latest Body Battery is NOT treated as a check-in reading. Trends show mean sleep, sleep score, overnight HRV and resting HR over rolling 7 and 28 days (including today if available), with data coverage and no clinical thresholds.
- No changes required to the activity import, session library, existing database schema, or secrets.

## Verification
Local regression tests use the confirmed daily summary response shape, synthetic dated historical responses and schedule records. No live private account or mobile rendering was tested in this package. Check history response coverage after deploying the optional function.

---

# Hockey Track v1.9.1 — 28 December 2026

## v1.9.1 — conditional restart support

Get back on track is visible only during the current week when two avoidable scheduled sessions were missed, or after a previous week with two avoidable misses, any missed prescribed RTR, or two missed strength sessions. Recovery-adjusted sessions, optional aqua/yoga/rest, replacements, and future sessions do not trigger it. Two completed strength sessions remain acceptable in RTR. Last-week prompts disappear when relevant training resumes; current-week prompts clear when the underlying shortfall resolves.

## Upgrade your existing GitHub Pages app

1. In v1.8, wait for **All changes synced**, then export a JSON backup in More → Review / Export. Keep it safe. Existing cloud data and profile IDs are retained: do not run a database reset or re-import profiles you already installed.
2. Unzip this release. Upload/replace the browser files at the root of your existing Hockey Track repository: index.html, all .js files, style.css, icon.png, manifest.webmanifest and optionally README.md. Do not overwrite your Supabase database. Do not upload the optional SQL setup to GitHub unless you want it in your source repository (it has no secrets, but the SQL is meant for Supabase).
3. Wait for GitHub Pages deployment, reload the app on your computer, and check that the heading says V1.9.1. Then close and reopen the home-screen app on your phone. If the previous build persists, reload from the browser and reopen the installed app; avoid clearing local storage until pending edits are safely synced.
4. Check that your existing sessions, daily check-ins, plans, library, phase and tournament targets are intact. Test a small edit, confirm sync and verify it on the other device before doing your first live running checklist.

## Garmin activity import — no additional secrets or deployment for the already working function

The app calls the existing authenticated `garmin-import` Edge Function. The Garmin API key remains server-side. It checks the latest activities after sign-in/app-open/re-entry, at most once every 15 minutes, and offers recent unlinked activities on Home. More → Garmin lists the returned recent activities and has a manual Refresh button. Import is never an automatic training log.

- Select **Review activity**, choose an existing matching log, scheduled activity or new log. Match suggestions use date, modality and approximate duration; ambiguous activities are never auto-linked. Existing drill completion and RPE are not inferred from Garmin.
- The session form retrieves the summary and original FIT/ZIP, fills available metrics, then requires you to confirm RPE before saving. Review date, type, completed drills and device metrics. A saved Garmin activity ID prevents duplicate linked records.
- You can also upload a downloaded FIT/ZIP within the session form or More → Garmin. Manual FIT upload does not have a Connect activity ID for deduplication. Review before logging.
- Garmin's running maximum speed (m/s) is converted to km/h; distances are metres. Bike/swim distance is separate from running/hockey external load. Legacy non-running distance fields are preserved rather than silently converted; revise them in old records if useful.
- Athlete zone lower boundaries are initially 93, 111, 130, 148, 167 bpm, based on your screenshots. Confirm or change these in Garmin settings. Derived zone minutes use record data and are estimates, not guaranteed copies of Garmin's activity-specific time-in-zone figures. HSR/sprint estimates initially use 16/20 km/h; sprint is nested within HSR. Set these consistently with your benchmark. Where sample coverage is inadequate, estimates are omitted.
- FIT speed-change estimates are **experimental** and saved separately; they do not masquerade as validated acceleration, braking or COD counts. The drill library can continue to provide explicitly labelled estimates for approved drills. Manual FIT and API summaries are tested against two real return-to-run sessions; the new live integration still needs a smoke test against your own deployed Edge Function.
- Recovery device fields require adding a `health` action to that Edge Function. The activity integration works without it. Until that action is configured, the optional import will show an unavailable message; keep manual daily check-ins. Do not replace the working activity function merely to enable the optional health card.

## What's new

- Purposeful **aerobic endurance minutes** distinct from Zone 2; the goal follows the actual endurance session, not the watch's zone category. Zone 2 remains visible as monitoring, and moderate/high cardio exposure remains separately measured. A standalone endurance swim can count its actual duration; use the optional completed endurance work override if the session differs from its intended structure. Phase target customisations are retained; tournament endurance work is not inferred from HR alone.
- Existing planned and recorded work stays separate. Future week recommendations use projected sessions and the previous week's recorded/planned stimuli. Past weeks give review, not a catch-up plan. Next Priority recognises stronger priorities and capacity; no automatic added impact. Unknown exposure still needs review. Keep the current clinical/coach-approved restrictions.
- Phase presets and optional acceptable strength target support RTR2 and RTR3; change the selected phase with Plan → Phase and weekly planning guide. Preferred and acceptable counts are session-count guidance, not custom physiological quotas. Review and adjust exposure guides as appropriate. Actual week and previous week guide uses completed, reasonably tolerated training history. Deload/reload ranges are editable planning references, not medically validated thresholds or demands to increase.
- Schedule displays category and selected profile, has running/hockey live checklist start/resume, completion dots and modified labels. Tick actual drill reps, skip, add or substitute a compatible approved library drill. The original prescription is kept; completed reps determine the profile estimate. Finish by logging duration, RPE and device metrics. Drafts sync using the existing training state; no load is awarded before final log.
- Rest and yoga icons, planned rest cards, intentional rest checklist and dashboard rest count. When moving a single-session day onto a protected day, offer a rest swap; warn when changes would leave fewer than two full projected rest days.
- Daily check-in floating button now saves the form instead of opening a blank form; local draft retention, short-term recovery guidance, recovery trends, optional habits, and the existing schedule adjustment rules. No clinical clearance is inferred.
- History lives in More, with search and type filter. Continuous benchmark view compares like-for-like records over four weeks; sparse data stays unknown. Get-back-on-track guidance recommends a manageable next appropriate session instead of retroactive catch-up.
- Optional private photo and caption on a completed activity. Run `optional-setup/private-photos.sql` once in your existing Supabase SQL Editor. Photos are compressed locally, stored in a private bucket and read using short-lived signed URLs. Backups retain paths and captions, not image bytes. Deleting an entire session may leave its photo in private storage; use Remove photo first or clean it up in Supabase Storage. No montage generation yet.
- Notification delivery (including scheduled activity / morning check-in reminders), full background discovery, and the tournament preparation retrospective/montage are **not** shipped in this build. True Web Push needs a separate subscribed-device and scheduled delivery setup. The daily check-in floating save control is shipped.

## First smoke test after deployment

1. Open Home while connected. Confirm there is a Garmin status or new activity card below the weekly load. Open More → Garmin and hit Refresh.
2. Select an already logged RTR activity to attach its data; check that its duration, HR, maximum speed and derived running distance look plausible. Confirm RPE and save only if the details are correct. Ensure it now says Already linked and there is only one log. Alternatively use the FIT file manually if the API is unavailable.
3. On the next real prescribed run, start the scheduled activity, mark one drill and leave/resume. Check the completed reps persisted, then complete the rest and log. Confirm the completed plan appears once with the correct status.
4. On Home review this week, next week and a past week; confirm load and exposure totals. Check a bike/swim log does not add running metres. On Recovery, fill and save using the floating button, return to the page and confirm the values persisted.
5. Verify data syncs on your phone and computer; optional storage setup can wait until after the core app is verified.

## Validation and limitations

All browser JS syntax checked. Automated VM logic tests passed for 19 profile imports, home/dashboard markup, purposeful swim minutes vs HR, exclusion of legacy bike distance from mechanical reporting, future and past week logic, RTR priorities and acceptable strength, rest swap, deload/reload, Garmin matching/deduplication, and partial drill totals. Actual FIT/ZIP parsing tested against two supplied RTR files. Browser executable was unavailable in the build environment, so interactive mobile rendering and deployed Supabase sign-in/sync, Garmin Edge Function calls, and photo uploads remain unverified end-to-end. No credentials, personal FITs or history are included in the release. Existing Garmin function remains unchanged.

---

# Hockey Track v1.8 — Road to Nationals 2027

Cumulative upgrade from v1.7.1, v1.7, v1.6.1 and v1.6.2. Static mobile-first PWA hosted at your existing GitHub Pages URL, using your existing Supabase sign-in and private training-state record. **No Supabase SQL, key, account, environment or local-storage migration is required.**

## Upgrade from v1.7.1 (or earlier)

1. Open the current app while online and check that your training data is synced. In More → Review, download a fresh JSON backup. Keep it safe; this contains personal training and recovery data.
2. Extract the release ZIP. Upload all 15 files (not the enclosing folder) to the root of your existing GitHub Pages repository, replacing the matching files and adding new ones. Commit once. Wait for Pages to deploy. The original hosting URL stays the same.
3. Open the app online on your laptop. Check the header reads **V1.8** and your existing account data remains present. If the old UI persists, refresh online or update the service worker without deleting website data. On your phone reopen the home-screen app online. Confirm the version and sync.
4. If you have already imported the v1.7 session library, skip this step; no profile reimport is needed for v1.8. Otherwise More → Library → Import profile(s): select **Hockey-Track-v1.7-session-profiles.json**, supplied separately. This single file includes the 19 new profiles from the skipped release plus recovery options. An identical reimport is skipped; changed prescriptions create a version. Existing DBSP and other profiles remain intact. No backups need restoring. You do not need to import the older individual JSON files.
5. For BIKE01 and BIKE02, the consolidated import may create a newer version. Use the latest version for future plans. Existing scheduled entries and weekly presets keep their original profile IDs. To switch a future scheduled session, remove and recreate it using the desired new profile (or update the preset before using it again). Historical session snapshots stay unchanged. Archive older versions only if you no longer want them in new profile selections; a planned or historical use still resolves its original profile. Do not delete a profile that you still need.
6. Review Plan phase dates and targets (especially the return-to-run start and planned six weeks). Change phase dates and weekly overrides only as needed. The upgrade does not change your saved phase dates, training plan or clinical restrictions.

## v1.8 — Baseline release

- Deployment: back up first, extract and upload **all 15 files**, including the new recovery.js. No SQL, account, storage-key or schema changes; no new import is required if your v1.7 library is installed. The recovery check-in, configuration and decision records are additional optional fields in the existing JSON state. Historical check-ins and next-day knee values remain in the backup/export. New activity logs omit next-day knee; editing a legacy activity preserves its old value.
- Daily check-in: Good / Fatigued / Sore / Both, sleep <6 / 6 / 7 / 8 / 9+ hours (hour bands), knee discomfort 0–10, function, symptoms and optional notes. Required fields have no invented defaults. Old numeric fatigue records are retained; legacy fatigue >=7 can indicate high fatigue in trend evaluation but does not invent a soreness or sleep answer. Missing check-ins neither count as good recovery nor as consecutive symptom days.
- In More → Review → Recovery alert settings, the default knee-review and hold alerts are 5 and 7, off-feet/RTR baseline 0, in-season baseline 3. These are user-provided decision-support thresholds to agree with the treating team, not clinical clearance. Two consecutive sore mornings or fatigue on two of three recent mornings (still fatigued today) prompt schedule review. Persistent short sleep prompts bedtime support, and three short nights with persistent fatigue may suggest a later same-day start if practical. One tired or sore day alone does not automatically cancel a session. A severe knee report, instability/locking, reduced extension/altered mechanics or significant functional loss blocks extra conditioning and prompts review/holding impact; moderate discomfort/swelling/reduced function prompts clinician/coach review rather than an arbitrary impact reschedule date. Recent severe symptoms also remain visible after improvement. Do not rely on this software to determine safe return to impact; red-flag symptoms require appropriate clinical assessment.
- Next Priority: recovery warnings and contextual suggestions remain visible even when targets are not met. It attempts a same-week move for a due core S&C/run session or hard conditioning when recovery warrants review, with marked rest days protected and no automatic catch-up. A proposed move can include skipping optional aqua/yoga at the destination day or removing optional work that day. No suitable move → review the schedule instead. Choose individual changes and confirm; if moving without the paired cancellation would produce a triple-session day, the app asks you to reconcile the schedule. Review or decline optional recommendations, and schedule decisions are saved with the reasons. Serious warnings cannot be dismissed through the "continue as planned" button. Recovery skips remain visible as skipped entries, without triggering automatic make-up work. This is a rules-based planner, not a clinician or an automatic optimiser.
- Already scheduled cards now open the specific day/session, highlight the plan and offer edit, move, remove, skip and log controls. Editing preserves the plan identity. Marked rest days require explicit confirmation for manual moves.
- Purposeful conditioning load: structured off-feet sessions, running and hockey (for tournament match load use recorded playing minutes). Supplementary and unclassified off-feet sessions do not inflate this AU metric; they still contribute known HR, duration and overall load. Strength and yoga count in overall load, not conditioning HR; all actual session loads remain in the ordinary weekly chart. The conditioning gauge is renamed Structured Cardio. The weekly demand matrix and exported exposure report use the same definition. Legacy unclear activities can be explicitly classified in the activity log.
- Next Priority evaluates completed work plus remaining plans and remaining structured slots. If a relevant full profile is a poor fit, it can suggest a reduced-volume version of known interval presets with warm-up and cooldown retained and rest counts adapted. Creating a reduced version is explicit; its original library profile remains unchanged. If slots are filled, change an existing conditioning session rather than automatically adding another. It avoids replacing the sole scheduled stimulus or a covered prescribed dose with an option that leaves a larger gap. Estimated load guide overages are shown for review; minor variance (initially up to 5% of the upper guide) can be considered rather than treated as an absolute safety ceiling. Recovery controls and direct prescribed bounds take precedence. No viable option → tell the user which gaps remain and why, not silently report complete. Comparisons of current and prior rolling 7-day overall recorded load are a review aid (default warning 25% rise with at least three prior reports; adjustable; not an injury predictor). Scheduled overall estimates display coverage, not invented S&C load. No training is added without your approval.
- Home exposure rows all have bars: targets retain their actual + scheduled progress track even for empty/unknown exposures; monitor-only rows use a muted-blue auto-scaling display with a clearly labelled non-target scale (10, 50, 100, etc., scaled by metric units). Restricted rows do not imply a target. A missing HR value remains unknown; scheduled HR intent is qualitative only. Do not add overlapping metrics.
- Acceptance checks: back up, deploy v1.8 (including recovery.js), confirm synced records on laptop and phone; open a planned card from Home; save today's new check-in; inspect Home bars and purposeful conditioning totals; review a recommendation without accepting it; if appropriate test an adjustment on a temporary planned session, then restore/remove the test entry. Compare completed and projected exposures before/after. Check that the weekly demand matrix and program export match.
- Validation: local JavaScript syntax and VM tests cover v1.7/v1.7.1 compatibility, 19-profile import, targeted replacements, reduced profile doses, supplementary aqua separation, monitor/target bars, check-in states/legacy fields, protected rest, dependent move + skip, stale/partial move rejection, decision history, and dashboard markup. Live device rendering and Supabase synchronization have not been tested in the build environment.

## v1.7.1 — Weekly demand matrix

Load → Weekly demand matrix now has All / S&C / Physiological / Mechanical views, a daily breakdown, and a weekly total column. It uses the same completed exposure calculations as Home with separate categories so strength HR cannot inflate conditioning, and profile drill counts cannot be confused with GPS-measured events. No scheduled work enters this matrix. Supplementary aqua contributes actual physiological exposure but does not count toward the structured conditioning gauge unless explicitly classified. Values are displayed to one decimal where needed. A dash means unavailable (including days with no eligible sessions); explicit zero remains zero; an asterisk marks partial reporting, so a total may be a lower bound. Shade intensity is relative to each row's maximum recorded day in the selected week, not an absolute intensity threshold or cross-week fatigue assessment. The table scrolls horizontally on small screens with sticky demand labels, and the selected view is a local UI preference.

No new session profiles or database changes. All original v1.7 features are maintained. The new matrix was tested in the simulated app for exact agreement with Home exposure values, appropriate filtering, future and planned-work exclusion, null and zero handling, partial values, fractional exposure, and all four views. Real phone/browser rendering remains to be checked after deployment.

## v1.7 changes (historical baseline)

- Home countdown, weekly progress, today's training, weekly load chart, check-in shortcut and colours retained. The conditioning count now represents structured off-feet conditioning; optional Aqua Zumba/recovery and unclassified activities are not credited as structured sessions. Choose Structured off-feet conditioning in the activity log if necessary.
- Training exposure has **Physiological / Mechanical** and **Phase / Tournament** switches. Phase shows recorded exposure (navy) and scheduled prescribed exposure (sky blue) without double counting. Bars stop at the target, while values retain the full amount. Monitor-only metrics have no target bar. Restricted impact shows a neutral instruction and a review flag if recorded. A target range is a planning guide, not an obligation.
- Physiological metrics show actual Garmin zone minutes and completed work. Zone 3+4 requires Z3 and Z4; Zone 4+5 requires Z4 and Z5. Blank is unknown, explicit 0 is valid. Z3+4 and Z4+5 overlap, so do not add their minutes. No projected HR minutes are invented: relevant profiles show "Stimulus planned". Zone benchmarks assume consistent % max HR zone definitions (~80%+ for Z4+5). If your Garmin zones or activity-specific settings differ, adjust the benchmark or compare consistently.
- Current off-feet and return-to-run default phase targets: Z2 45–60 min; Z3+4 30 min; Z4+5 10–20 min; aerobic-power work 12 min; repeated hard efforts 12–18; conditioning sRPE 400–600 AU. Z5, hard work and conditioning duration are monitored in this phase. Strength is excluded from conditioning exposure but retained in the normal weekly training load. Plan → Training exposure targets is editable. Later phases can set targets when the coach has provided their prescription.
- Tournament shows the same metrics across the rolling tournament-length period (default 9 days); no scheduled workload enters its numerator. Defaults: 7 games × 54 on-field minutes = 378 min; Z2 75 min; Z3+4 245 min; Z4+5 189 min; Z5 38 min; repeated hard efforts 100; conditioning sRPE 3,024 AU (assumed match RPE 8); duration 378 min. Default defensive-midfield distance targets use 120 m/min, 17.5 m/min HSR, 4.5 m/min sprint. Aerobic-power work and other non-equivalent metrics are monitored rather than assigned a false match target. More → Compete has editable playing minutes, games, days, position rates and physiological benchmarks. Default physiological targets scale with the benchmark; saving custom values overrides them until Reset defaults.
- Match duration and load in the tournament comparator use actual reported playing minutes if present; otherwise those measures are unknown. HR zone minutes from a full recording may include substitutions/breaks and are not reconstructed as on-field data. A training effort is not automatically equivalent to a match effort. Tournament % and match equivalents are indicative volume comparisons, not predicted performance, fitness or readiness.
- Next Priority shows remaining scheduled sessions and a short list of recommendations. Missed/explicitly skipped sessions are identified after the day has passed (today is still due). Missed S&C is prioritised only if not covered by planned substitutes, and missed impact is for coach review, not automatic catch-up. Session suggestions use recorded exposure and remaining scheduled profiles. Exact planned work is aggregated; planned conditioning load is an estimate based on profile planned duration × optional expected whole-session RPE. No extra sessions are added automatically. If targets are addressed by the schedule, Rest and optional light Aqua Zumba / gentle yoga appear instead of extra hard work. Keep marked full rest days. Knee concerns or recovery flags can suppress optional work; the app is not medical clearance.
- Schedule displays the completed log within its planned activity; no duplicated activity card on the calendar. Explicit plan IDs take precedence. A unique same-day exact profile or name/modality match can associate an older manually logged activity; ambiguous double sessions remain separate until deliberately linked. Use Log session on the planned card when possible. Mark skipped, move or restore planned items; weekly presets and double-session days remain supported.
- Return-to-run profiles contain completed-drill calculations; enter actual reps and substitute approved drills or use revised profiles if the plan changes. The two-session weekly reference derives from the selected phase start, number of planned runs and imported prescription (not a catch-up prescription). Some curves/D-strafe/box distances are unresolved and intentionally omitted from known distance; drill reps are not equivalent to device COD/acceleration threshold counts.
- Review summary includes exposure metrics, planned projection, tournament benchmark, recovery and recommendations. Inspect personal data before sharing.

## Profiles included in the separate import

6 return-to-run sessions; 1 optional straight-only Linear 1 alternative (coach approval); 3 bike sessions (steady, 4 × 3 min, intermittent 15:45); 7 off-feet options (deep-water base/power/intermittent, easy swim, seated SkiErg base/intermittent, assault bike intermittent); 2 recovery options (Aqua Zumba and gentle yoga/mobility). Rest is a rest-day marker, not an activity profile. Estimates are adjustable by creating a new profile version. The app does not auto-schedule any of the imports. Keep existing DBSP profiles.

## Quick acceptance checks after deployment

- Header V1.8; sign in to the same account on both devices; current sessions, weekly preset, DBSP profiles, phase dates and recovery entries visible. Confirm sync status before editing on another device.
- Import the JSON once, confirm 19 new/updated definitions, then use the latest version for new schedules.
- Home: switch all four exposure controls; view phase and rolling tournament. Check monitor-only metrics and unknown HR appear without simulated zone minutes. 
- Schedule an imported bike profile in a suitable slot; confirm the projected prescription, estimated load and Next Priority update. Log the activity from its planned card; confirm it appears once and actual reps/HR replace the planned contribution. The full session history below remains a separate browsing list.
- Mark one planned activity skipped; confirm Next Priority updates. Restore it afterward. Verify a present-day uncompleted activity is still scheduled, not missed.
- Verify a test backup/export works. Remove any test records you added, then sync.

## Validation and limitations

JavaScript syntax and simulated-app logic tested with 19 profile imports, repeat imports, phase/tournament arithmetic, planned work vs actual, missing Garmin fields, match minutes, partial exposures, linked and unlinked activities, missed and replacement sessions, protected rest, recovery flags, reference targets, export and dashboard markup. Live rendering and real Supabase sign-in/sync were not tested in the build environment; verify on your devices after deployment. Device metrics remain manual entry; no Garmin API/FIT auto-import, AI service or external telemetry has been added. Session library imports are templates, not personalised medical or rehabilitation clearance. Preserve clinician-approved restrictions.
