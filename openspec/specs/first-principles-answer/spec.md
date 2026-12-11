# first-principles-answer Specification

## Purpose

Give the user one reusable sentence that names the decisive causal property of a decision or question, inside the exact character or word budget they stated, instead of restating surface facts or listing features.

## Requirements

### Requirement: The skill SHALL answer within the user's hard budget

`first-principles-answer` SHALL return one compressed answer whose counted length does not exceed the budget the user stated. The answer SHALL state the decisive causal property of the decision or question rather than restating the question, listing features, or substituting evaluative adjectives for a cause.

#### Scenario: Chinese character budget

- **WHEN** the user asks for a rationale in 32 Chinese characters
- **THEN** the delivered sentence counts at most 32 units under the counting rule below

#### Scenario: English word budget

- **WHEN** the user asks for a rationale in 10 words
- **THEN** the delivered sentence contains at most 10 whitespace-separated words

#### Scenario: Over-budget draft

- **WHEN** the first draft exceeds the budget
- **THEN** the skill removes units and re-counts before delivery; it never delivers an over-budget sentence

### Requirement: The counting rule SHALL be explicit and repeatable

The skill SHALL count one CJK character as 1, one contiguous run of Latin letters or digits as 1 token, and punctuation or whitespace as 0. When the user asks for words, the skill SHALL count whitespace-separated words and still count each CJK character as 1.

#### Scenario: Mixed CJK and Latin tokens

- **WHEN** the sentence contains `A`, `B`, or `API` alongside Chinese characters
- **THEN** each Latin token counts as 1 and each Chinese character counts as 1

#### Scenario: Count proof requested

- **WHEN** the user asks for the count to be shown
- **THEN** the skill appends a second line `count=N` and does not change the answer sentence

### Requirement: The skill SHALL prefer the decisive property over surface detail

The skill SHALL select the property that would change the user's decision if it were false. It SHALL strip names, UI detail, scheduling, and implementation labels before compressing. A shorter sentence that preserves the causal relation SHALL be preferred over a padded sentence that reaches the budget.

#### Scenario: Decision comparison

- **WHEN** the user asks why option A is preferred over option B
- **THEN** the answer names the relation that makes A better, such as contract alignment, coupling direction, reversibility, or cost structure

### Requirement: The skill SHALL not fabricate when inputs are insufficient

When the question lacks the information needed to identify the decisive property, the skill SHALL say what is missing in one short sentence within the budget. It SHALL NOT invent facts, paths, APIs, or numbers.

#### Scenario: Undefined options

- **WHEN** the user asks why A is better than B without defining A and B
- **THEN** the skill asks for the definitions or states that they are undefined, within the budget

### Requirement: The skill SHALL route non-compression requests elsewhere

The skill SHALL NOT be used for concept teaching, root-cause diagnosis, or broad strategy exploration. Those requests route to `explain-clearly`, `essence-diagnosis`, and `think-big` respectively.

#### Scenario: Concept explanation request

- **WHEN** the user asks what a concept is or how a mechanism works
- **THEN** the request routes to `explain-clearly` rather than `first-principles-answer`
