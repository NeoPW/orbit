## MODIFIED Requirements

### Requirement: Formatted note
While the note field is not focused and the note is not empty, the note SHALL be shown formatted: lines starting with `# `, `## ` or `### ` as headings, `- ` or `* ` lines as bullets nested by indentation (two spaces per level), `- [ ] ` and `- [x] ` lines as checkboxes, `**text**` as bold, `*text*` or `_text_` as italic and `` `text` `` as code; everything else as plain text, with line breaks kept. Text SHALL never be interpreted as HTML. Clicking the formatted note outside a checkbox, or focusing it and pressing Enter, SHALL switch to the text field with the cursor at the end. An empty note SHALL show the text field, except on the phone, where it is one row until tapped (see mobile-layout, "Today's note on the phone").

#### Scenario: Headings, bullets and emphasis
- **WHEN** the note is "# Plan\n- **Call** the bank\n  - ask about _fees_" and the field is not focused
- **THEN** it shows the heading "Plan", a bullet with "Call" in bold, and below it an indented bullet with "fees" in italic

#### Scenario: HTML stays text
- **WHEN** the note is "<b>hi</b>"
- **THEN** the formatted note shows the text "<b>hi</b>"

#### Scenario: Back to editing
- **WHEN** the user clicks the formatted note outside its checkboxes
- **THEN** the text field shows the note's text with the cursor at the end
