# tech-review-doc Specification

## MODIFIED Requirements

### Requirement: Output path and naming

The skill MUST write the review file next to the input design document, named `tech-review-{topic}-{YYYY-MM-DD}.md`, where topic is derived from the design title and the date is the generation date. The Markdown file is the sole deliverable; the skill MUST NOT generate a sibling `.html` file.

#### Scenario: Sibling output file

- **WHEN** generation completes successfully
- **THEN** a file matching `tech-review-*-*.md` exists in the same directory as the input design document
