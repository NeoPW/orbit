# exercise-history Specification

## Purpose
Shows how an exercise develops over time and what a finished session achieved: best sets, estimated one-rep max, new bests, weight moved and the comparison with last time, for strength and bodyweight exercises.

## Requirements

### Requirement: Work sets
Only work sets SHALL count for bests, estimated one-rep max, comparisons and last time. Warm-up sets SHALL NOT count as work sets.

#### Scenario: Warm-ups ignored
- **WHEN** Bench press had warm-ups 8 × 30 kg and 8 × 45 kg and the work sets 8 × 60 kg
- **THEN** its best set and last time use only 8 × 60 kg

### Requirement: Estimated one-rep max
A strength work set SHALL have an estimated one-rep max of weight × (1 + reps ÷ 30), or its weight for 1 rep, shown in whole kg. Other exercise types SHALL have none.

#### Scenario: Eight reps
- **WHEN** a Bench press set is 8 × 65 kg
- **THEN** its estimated one-rep max is shown as 82 kg

#### Scenario: Bodyweight
- **WHEN** an exercise is bodyweight
- **THEN** no estimated one-rep max is shown anywhere for it

### Requirement: Best set
An exercise's best set SHALL be chosen over all its work sets in finished sessions.
- Strength: the set with the highest estimated one-rep max.
- Bodyweight: the set with the most reps, and among those the highest added weight (none counting as 0).

#### Scenario: Strength
- **WHEN** Bench press has the work sets 8 × 62.5 kg and 6 × 67.5 kg
- **THEN** its best set is 6 × 67.5 kg (est. 81 kg rather than 79 kg)

#### Scenario: Bodyweight
- **WHEN** Push-ups had sets of 32, 28 and 32 reps, none with added weight
- **THEN** its best set is 32 reps

### Requirement: New best
A finished session SHALL set a new best for an exercise when one of its work sets beats every work set of that exercise in sessions started earlier. Strength: a higher estimated one-rep max. Bodyweight: no earlier set had at least as many reps with at least as much added weight (none counting as 0). The first session of an exercise SHALL NOT be a new best.

#### Scenario: Strength best
- **WHEN** Bench press's earlier best was 8 × 62.5 kg (est. 79 kg) and a session has 8 × 65 kg
- **THEN** that session sets a new best for Bench press

#### Scenario: Weighted bodyweight best
- **WHEN** Dips earlier had at most 10 reps at +10 kg and 14 reps without added weight, and a session has 11 reps at +10 kg
- **THEN** that session sets a new best for Dips

#### Scenario: Not a bodyweight best
- **WHEN** Dips earlier had 12 reps at +10 kg and a session has 11 reps at +10 kg
- **THEN** that session sets no new best for Dips

#### Scenario: Less assistance
- **WHEN** Assisted dips earlier had at most 10 reps at −15 kg and a session has 10 reps at −12.5 kg
- **THEN** that session sets a new best for Assisted dips

#### Scenario: First time
- **WHEN** Push-ups are done for the first time
- **THEN** that session sets no new best for Push-ups

### Requirement: Exercise history screen
Tapping an exercise on the Workouts screen SHALL open its history, with the name, type and Edit (opens the exercise form), then its sessions. The history exists only in the phone layout; in a wider window its address leads to Home. Without sets it SHALL show an icon and "No sets yet".

#### Scenario: Open
- **WHEN** the user taps Bench press in the exercise list
- **THEN** Bench press's history opens, and Edit opens its form

#### Scenario: Never done
- **WHEN** Swim has no sets
- **THEN** its history shows "No sets yet"

### Requirement: History figures
The history SHALL show, for a strength exercise, its best set, its best estimated one-rep max and its number of sessions. For a bodyweight exercise it SHALL show its best set, its best session (the most reps in one session) and its number of sessions. For endurance and timed exercises it SHALL show the number of sessions.

#### Scenario: Strength
- **WHEN** Bench press was done in 14 sessions with the best set 8 × 65 kg
- **THEN** its history shows "8 × 65 kg", "82 kg" and "14"

#### Scenario: Bodyweight
- **WHEN** Push-ups were done in 21 sessions, at most 32 reps in a set and 84 reps in a session
- **THEN** its history shows "32 reps", "84 reps" and "21"

### Requirement: History trend
The history of a strength or bodyweight exercise SHALL chart one value per finished session, over its last 20 sessions, oldest to newest. Strength: the best estimated one-rep max, switchable to top weight or volume (reps × kg). Bodyweight: the most reps in a set, switchable to total reps. With fewer than two sessions, no chart SHALL be shown.

#### Scenario: Strength
- **WHEN** Bench press was done in 14 sessions
- **THEN** the chart shows 14 points of the best estimated one-rep max, and "Volume" switches it to reps × kg

#### Scenario: Bodyweight
- **WHEN** Pull-ups were done in 8 sessions
- **THEN** the chart shows the most reps in a set of each, and "Total reps" switches it

### Requirement: History sessions
The history SHALL list the finished sessions with work sets of the exercise, newest first. Each SHALL show its date, the session's name and the work sets, plus a "Best" badge when that session set a new best for the exercise. Tapping one SHALL open that session's summary.

#### Scenario: Listed
- **WHEN** Bench press was done on 27 Nov in "Push day" with 8, 8, 7, 6 × 65 kg, a new best
- **THEN** the list starts with 27 Nov, "Push day", the four sets and "Best"

### Requirement: Session summary
After finishing a session, the app SHALL show its summary: the name, date and time range, the time, the number of sets, the reps of strength and bodyweight sets, and the weight moved. Then come the new bests and each exercise with its sets and its comparison with last time. Done SHALL lead to the Workouts screen and Edit to the session.

#### Scenario: After finishing
- **WHEN** the user finishes "Push day" (18:05–19:03) with 13 sets and 155 reps
- **THEN** the summary shows "Push day", 18:05–19:03, 58 min, 13 sets and 155 reps

### Requirement: Weight moved
A session's weight moved SHALL be the sum of reps × kg over its strength sets (twice for a dumbbell exercise, one dumbbell per hand) and reps × added weight over its bodyweight sets with a positive added weight, warm-ups included. When it is 0, the summary SHALL leave it out.

#### Scenario: Mixed session
- **WHEN** a session has Bench press 8, 8, 7, 7 × 62.5 kg, Overhead press 10, 9, 9 × 40 kg, Dips 11, 10, 9 at +10 kg and Push-ups 25, 22, 20
- **THEN** its weight moved is 3,295 kg

#### Scenario: Dumbbells count twice
- **WHEN** a session has only Incline press (dumbbells) 10, 10 × 22.5 kg
- **THEN** its weight moved is 900 kg

#### Scenario: Assisted
- **WHEN** a session has only Assisted dips 10, 10 at −15 kg
- **THEN** the summary shows no weight moved

#### Scenario: Bodyweight only
- **WHEN** a session has only Pull-ups and Push-ups without added weight
- **THEN** the summary shows the reps and no weight moved

### Requirement: Comparison with last time
In the summary, each strength or bodyweight exercise with a last time SHALL show one comparison. If the weight of its heaviest work set (for bodyweight: the added weight, none counting as 0) differs from last time: the difference in kg. Otherwise: the difference in the reps of its work sets, or "same". Endurance and timed exercises SHALL show none.

#### Scenario: Heavier
- **WHEN** Bench press was 8, 8, 7, 7 × 62.5 kg and last time 8, 8, 8, 8 × 60 kg
- **THEN** it shows "↑ 2.5 kg"

#### Scenario: More reps
- **WHEN** Pull-ups were 11, 11, 10 and last time 10, 10, 9, all without added weight
- **THEN** it shows "↑ 3 reps"

#### Scenario: Same
- **WHEN** Overhead press was 10, 9, 9 × 40 kg and last time 10, 9, 9 × 40 kg
- **THEN** it shows "same"

### Requirement: Recent sessions show bests
On the Workouts screen, a recent session that set a new best SHALL show a badge with the number of new bests.

#### Scenario: Two bests
- **WHEN** "Legs" set new bests for Squat and Lunges
- **THEN** its row in Recent sessions shows "2 bests"
