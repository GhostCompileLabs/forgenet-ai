# Methods and limitations

## Evidence and storage

The default simulation date is 2026-12-16. Seed 42 controls deterministic generation. Active membership counts distinct current members attending a host session over 60 days. A group with no session within 30 days is flagged. Mentor utilization is filled slots divided by offered slots. The briefing groups related triggers and uses the browser date for generation. Its two-page layout is tested with the default cohort. Large edits can add pages.

Graphology uses only undirected collaboration pairs. Degree is the share of possible direct neighbors. Betweenness uses shortest paths. Density is twice the edge count divided by n(n−1). D3 pans and zooms a grouped SVG. Aggregated links represent hidden relationships. Shared skills and suggested connections never create collaboration edges.

Dexie stores versioned collections for profiles, assignments, sessions, communities, initiatives, awards, saved teams, results and audit events. Skills and attendance are nested. The current implementation writes the small snapshot in one transaction and rejects stale-tab writes. Refresh reconstructs derived analytics. Data persists in the current browser until reset or browser data removal. CSV output quotes fields, escapes quotes and prefixes formula-like values.

## Mentor ranking

Self, existing pairs and full mentors are excluded. The score out of 100 adds 35 times average mentor proficiency across the learner's skills (missing values count as zero), 25 times proficiency on the objective, 15 times the positive experience difference capped at eight years and divided by eight, 15 times free capacity fraction times eight-hour shift overlap fraction, and 10 for different departments. Proficiency is divided by five. Custom percentages must total 100. Time zones are fixed offsets and ignore daylight savings. A high composite score can include a weak objective match. Inspect the objective level and confirm actual availability.

Mentor evaluation uses profiles 100–149 for development and 150–199 for held-out scoring. Binary relevance is defined separately as goal proficiency at least four and at least two years of additional experience. Labels are rule-based and share inputs with the ranking. No real users rated matches. Precision divides hits by five. Recall divides by relevant candidates. No relevant labels means zero recall. MRR uses the first hit and nDCG uses log-discounted binary relevance. Coverage measures receiving candidates, while unmatched counts requests without relevant candidates. Random results average five seeded draws. Timings include evaluation overhead. No capacity is consumed across independent test cases.

## Team formation

Greedy selection adds the best eligible engineer at each step. A single pass tests replacements at unlocked seats. Required roles receive priority and must be present at the end. This heuristic can miss a feasible or globally optimal combination. Score weights are 40 for minimum-level skill coverage, 20 for mean best proficiency across requirements, 15 for average available hours normalized to 20, 10 for department diversity, 10 for experience range capped at ten years and 5 for common working hours. Disabling a preference makes its contribution constant. Availability is a planning estimate. Saving a team does not reserve time.

Each of 20 tests rotates the six default skill indices with wraparound. The same five seats, proficiency floor of four and eight-hour minimum apply to every method. Feasible means full coverage after applying eligibility filters. Random uses five draws per test. Coverage deviation pools draws and challenges. The simple test sets can saturate coverage and hide differences.

## Knowledge loss

Experts have proficiency five. The targeted order sums inverse expert counts over each person's expert skills. Removal of 1, 5 and 10 people is simulated on copies. Twenty random removals per size provide a baseline. The lab reports lost skills, connected components, available mentors and remaining people without an available advanced mentor. The simulation never deletes real records. Clear simulation removes only saved experiment results.
