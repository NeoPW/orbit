## MODIFIED Requirements

### Requirement: Log work on a task
The task page SHALL offer "Log work" with a start, an end and a note (see work-log, "Start and end of work"). The entry SHALL belong to the task and, when the task is assigned to a project or goal, also to that project or goal.

#### Scenario: Log on a standalone task
- **WHEN** the user logs 14:00 to 14:30 on the standalone task "Tax return"
- **THEN** the task page lists a 30-minute manual entry

#### Scenario: Log on a goal's task
- **WHEN** the user logs 20 minutes of work on the task "Book physio", assigned to "Get fit"
- **THEN** the entry belongs to the task and to "Get fit"
