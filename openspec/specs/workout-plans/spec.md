# workout-plans Specification

## Purpose
Turns a workout from a list of exercises into a plan: targets per exercise, a progression rule that suggests the next weights and reps, supersets and training days, for strength and bodyweight exercises alike.

## Requirements

### Requirement: Targets of a workout's exercises
In the workout form, each strength or bodyweight exercise of a workout SHALL optionally have a target: a number of sets (1 to 10), a rep range with a bottom (1 to 100) and an optional top (at least the bottom), and whether the last set goes to failure. Endurance and timed exercises SHALL have no target. An exercise without a target SHALL be logged as before this change.

#### Scenario: Strength target
- **WHEN** the user sets Bench press in "Push day" to 4 sets of 6–8 and saves
- **THEN** "Push day" shows Bench press with "4 × 6–8"

#### Scenario: Bodyweight target to failure
- **WHEN** the user sets Pull-ups in "Calisthenics" to 3 sets of 8–12 with the last set to failure and saves
- **THEN** "Calisthenics" shows Pull-ups with "3 × 8–12 · last to failure"

#### Scenario: No top
- **WHEN** the user sets Push-ups to 3 sets with the bottom 10 and no top
- **THEN** the target reads "3 × 10+"

#### Scenario: Range the wrong way round
- **WHEN** the user enters the rep range 12 to 8 and saves
- **THEN** the workout is not saved and the form shows "Enter a rep range from low to high"

#### Scenario: Not for timed exercises
- **WHEN** Chest stretch (timed) is in the workout being edited
- **THEN** the form offers no target for it

### Requirement: Warm-up sets in a target
A strength exercise's target SHALL optionally have 1 to 3 warm-up sets. A bodyweight exercise's target SHALL NOT offer warm-up sets.

#### Scenario: Two warm-ups
- **WHEN** the user turns on 2 warm-up sets for Bench press and saves
- **THEN** Bench press's target has 2 warm-up sets

#### Scenario: None for bodyweight
- **WHEN** the user edits the target of Dips (bodyweight)
- **THEN** no warm-up setting is offered

### Requirement: Progression setting
A target SHALL have progression on or off (on for a new target) and a step in kg from 0.5 to 20 (2.5 until changed). For a bodyweight exercise the step SHALL apply to the added weight.

#### Scenario: Default
- **WHEN** the user gives Bench press a target
- **THEN** its progression is on with a step of 2.5 kg

#### Scenario: Smaller step
- **WHEN** the user sets the step of Lateral raise to 1 kg and saves
- **THEN** Lateral raise's progression step is 1 kg

### Requirement: Suggestion from progression
For an exercise with a target and progression on, and with last time (see workouts, "Last time"), the session SHALL suggest one weight W for all work sets and reps per set. W is the weight of last time's first work set (for bodyweight its added weight, none counting as 0). Warm-up sets SHALL NOT count.
- If last time had at least the target's number of sets, all of them at or above the top: W plus the step, at the bottom reps.
- Otherwise: W, and per set last time's reps at that position plus 1, at most the top. Sets past last time's count use its last set.

#### Scenario: Up in weight
- **WHEN** Bench press (4 × 6–8, step 2.5) had 8, 8, 8, 8 × 60 kg last time
- **THEN** all four sets suggest 6 × 62.5 kg

#### Scenario: Not every set reached the top
- **WHEN** Bench press (4 × 6–8) had 8, 8, 7, 7 × 62.5 kg last time
- **THEN** the sets suggest 8, 8, 8, 8 × 62.5 kg

#### Scenario: Bodyweight reps
- **WHEN** Pull-ups (3 × 8–12) had 10, 10, 9 reps without added weight last time
- **THEN** the sets suggest 11, 11, 10 reps without added weight

#### Scenario: Weighted bodyweight goes up
- **WHEN** Dips (3 × 8–12, step 2.5) had 12, 12, 12 reps with +10 kg last time
- **THEN** all three sets suggest 8 reps with +12.5 kg

#### Scenario: Less assistance
- **WHEN** Assisted dips (3 × 8–12, step 2.5) had 12, 12, 12 reps with −15 kg last time
- **THEN** all three sets suggest 8 reps with −12.5 kg

#### Scenario: Assistance gone
- **WHEN** Assisted dips (3 × 8–12, step 2.5) had 12, 12, 12 reps with −2.5 kg last time
- **THEN** all three sets suggest 8 reps without added weight

#### Scenario: No top
- **WHEN** Push-ups (3 × 10+) had 25, 22, 20 reps last time
- **THEN** the sets suggest 26, 23, 21 reps

#### Scenario: Fewer sets last time
- **WHEN** Bench press (4 × 6–8) had 8, 8, 8 × 60 kg last time
- **THEN** the sets suggest 8, 8, 8, 8 × 60 kg

#### Scenario: Progression off
- **WHEN** Bench press has progression off and had 8 × 60 kg and 6 × 62.5 kg last time
- **THEN** the sets suggest 8 × 60 kg and 6 × 62.5 kg, as without a target

### Requirement: Progression hint
An exercise with a suggestion from progression SHALL show one hint line with last time's work sets and the suggestion:
- When the weight goes up: "Last time <sets> — up to <weight>".
- Otherwise: "Last time <sets> — aim for <reps>", where <reps> is the first set's suggested reps.

#### Scenario: Strength up
- **WHEN** Bench press suggests 62.5 kg after 8, 8, 8, 8 × 60 kg
- **THEN** the hint reads "Last time 4 × 8 at 60 kg — up to 62.5 kg"

#### Scenario: Bodyweight aim
- **WHEN** Pull-ups suggest 11, 11, 10 after 10, 10, 9 reps
- **THEN** the hint reads "Last time 10, 10, 9 — aim for 11"

#### Scenario: Weighted bodyweight up
- **WHEN** Dips suggest +12.5 kg after 12, 12, 12 reps with +10 kg
- **THEN** the hint reads "Last time 12, 12, 12 at +10 kg — up to +12.5 kg"

### Requirement: Session keeps the plan's targets
Starting a session from a workout SHALL copy each exercise's target and superset link into the session. Changing the workout afterwards SHALL NOT change a running or finished session.

#### Scenario: Plan changed during a session
- **WHEN** a session of "Push day" runs with Bench press at 4 × 6–8 and the user changes "Push day" to 5 × 5
- **THEN** the running session still shows 4 × 6–8

### Requirement: Supersets
In the workout form, an exercise SHALL be linkable with the next one ("Superset with next"). Consecutive linked exercises form a group, shown together in the workout and the session. In a session, logging a set of an exercise that is not its group's last SHALL NOT start a rest countdown. It SHALL open the group's next exercise in the focus view.

#### Scenario: Grouped
- **WHEN** Dips is linked with the next exercise, Cable fly
- **THEN** the workout and its sessions show Dips and Cable fly together as a superset

#### Scenario: No rest inside the group
- **WHEN** the user logs a set of Dips in the focus view
- **THEN** no rest countdown starts and the focus view shows Cable fly

#### Scenario: Rest after the group
- **WHEN** the user then logs a set of Cable fly (rest 1:30)
- **THEN** a rest countdown of 1:30 starts and the focus view returns to Dips

### Requirement: Training days
A workout SHALL optionally have training days, any of Monday to Sunday, chosen in its form. A workout row on the Workouts screen SHALL show its days.

#### Scenario: Two days
- **WHEN** the user picks Monday and Thursday for "Push day" and saves
- **THEN** the row of "Push day" shows "Mon · Thu"

### Requirement: Next up
The Workouts screen SHALL show "Next up". It is the workout with today as a training day and no finished session started today, the first by name when there are several. If there is none, it is the first workout with a training day in the next six days, labelled with that weekday. "Next up" SHALL show the workout's exercises with their targets and suggested weight, and Start while no session runs. Without such a workout it SHALL be left out.

#### Scenario: Today
- **WHEN** today is Thursday and "Push day" has Monday and Thursday and was not done today
- **THEN** Next up shows "Push day" with "today" and Start

#### Scenario: Done today
- **WHEN** "Push day" was finished today and "Legs" has Saturday, two days ahead
- **THEN** Next up shows "Legs" with "Sat"

#### Scenario: No training days
- **WHEN** no workout has training days
- **THEN** the Workouts screen shows no Next up

#### Scenario: Bodyweight preview
- **WHEN** Next up is "Calisthenics" with Dips (3 × 8–12) suggesting +12.5 kg
- **THEN** its preview lists Dips with "3 × 8–12 · +12.5 kg"

### Requirement: This week
The Workouts screen SHALL show the current week, Monday to Sunday. Each day SHALL show the finished sessions started that day and, for today and later days, the workouts planned for it that have no finished session yet that day. A line SHALL count the finished sessions of the week against the planned workout days of the week.

#### Scenario: Mid-week
- **WHEN** "Push day" is planned Monday and Thursday and "Legs" Wednesday, "Push day" was done Monday and "Legs" Wednesday, and today is Thursday
- **THEN** Monday and Wednesday show the done sessions, Thursday shows "Push day" as planned, and the line reads "2 of 3 planned"
