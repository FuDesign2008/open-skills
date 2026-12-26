# Debug Workflow Reference

## Investigation Templates

Use these templates for a full report, omitting sections that have not been reached.

```text
REPRODUCTION
Input:         [exact trigger]
Actual:        [observed wrong result]
Expected:      [expected contract]
Deterministic: YES / NO — [conditions when NO]

LOCATION
Symptom site:  [file:line]
Root-cause:    [file:line]
Causal chain:  [A -> B -> C]

HYPOTHESIS
Mechanism:     [specific root-cause mechanism]
Evidence:      [facts that support it]
Prediction:    [distinguishing observation if true]
Confidence:    HIGH / MEDIUM / LOW

VERIFICATION
Original case: PASS / FAIL
Adjacent 1:    PASS / FAIL — [boundary or branch]
Adjacent 2:    PASS / FAIL — [boundary or branch]
Tests:         PASS / FAIL / NOT AVAILABLE — [evidence]
Callers:       UNAFFECTED / AFFECTED — [details]
Verdict:       PASS / FAIL
```

## Failure Recovery Reports

```text
HYPOTHESIS INVALIDATED
Attempts:      [two attempts on the same hypothesis]
Why rejected:  [observation that falsifies the mechanism]
New category:  [different root-cause category]

BLOCKED — 3 attempts failed
Attempts:      [1..3: approach -> observed result]
Known facts:   [confirmed evidence]
Missing facts: [specific unknown]
Next evidence: [exact experiment or observation required]
```

## Worked Example: Updates Reappear Intermittently

A profile update returns 200 with the new data, yet refreshing sometimes shows old data. Phase 1 records exact input and a 1-in-3 failure rate.

Static trace finds this chain: the handler writes through a deferred transaction, invalidates cache before commit, and a periodic `refreshCache` job reads uncommitted old database state and repopulates the cache before commit. The next refresh serves that stale cache entry. This explains both the intermittent loss and the correct immediate response.

A minimal fix moves cache invalidation to the transaction's after-commit hook. Verification runs 50 rapid updates, checks concurrent sessions and restart recovery, and runs the existing cache and profile tests. Adding a catch-ignore around the refresh job or disabling caching would hide symptoms instead of repairing the causal mechanism.

## Gate Traceability

| Gate | Verification focus |
|---|---|
| Reproduce or exact static trace | Evidence exists before causal editing |
| Symptom-to-intent trace | Origin is separated from manifestation |
| Falsifiable hypothesis + confidence | Predictions distinguish alternatives |
| Minimal non-masking fix | Cause changes, unrelated scope stays stable |
| 1 original + 2 adjacent + tests + callers | Mechanism is verified, not symptom suppression |
| 2 hypothesis invalidations / 3 stop | No open-ended guess loops |
