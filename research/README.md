# Exploratory prior art and product comparison

Review date 2026-12-16. This is a literature and published product review, without hands-on vendor testing or a patent search. No novelty or patentability conclusion is implied. Dates are shown where established.

## Executive summary

Engineering leaders face different decisions when they need to locate expertise, select a mentor and staff a project. A document-based expert search can find knowledgeable people without establishing who has time to teach. A matching system can rank candidates without showing how much expertise would remain if a specialist stepped away.

ForgeNet puts these decisions in one synthetic example. Its main benefit for evaluation is that the operator can trace each score to a profile and compare choices against simpler methods. The biggest uncertainty is whether profile levels represent teachable skills. The next study should collect independently rated pairs, compare acceptance and completion, and test whether a backup engineer actually takes over a task. Any workplace trial would need consent, access controls, retention limits and an appeal process.

## Comparison matrix

| Source and organization | Approach and overlap | ForgeNet difference | Open question |
|---|---|---|---|
| [Finding a team of experts in social networks](https://doi.org/10.1145/1557019.1557074), ACM KDD, 2009 | Team selection using skills and social networks | ForgeNet scores work-hour overlap and departments directly | Does graph distance predict coordination cost? |
| [A language modeling framework for expert finding](https://doi.org/10.1016/j.ipm.2008.06.003), Elsevier, 2009 | Ranks experts from textual evidence | Explicit synthetic levels replace document inference | How quickly do profiles become stale? |
| [Bus Factor in Practice](https://kairos.jetbrains.com/research/publications/bus-factor), JetBrains Research | Examines knowledge distribution and dependency | Simulates loss of skill holders instead of estimating project abandonment | Which knowledge channels should count? |
| [Explainable Recommendation: A Survey and New Perspectives](https://doi.org/10.1561/1500000066), Zhang and Chen, 2020 | Reviews explanations for recommendations | Provides score inputs and editable weights | Can users detect a poor fit? |
| [Communities of practice](https://wenger-trayner.dreamhosters.com/communities-of-practice/), Wenger-Trayner | Shared learning around a practice | Tracks participation using event records | Does attendance reflect learning? |
| [Building Welcoming Communities](https://opensource.guide/building-community/), GitHub Open Source Guides | Community participation and support | Focuses on program health and session cadence | Who is excluded by meeting times? |
| [Match Scores](https://help.togetherplatform.com/en-us/articles/15877893-match-scores), Together Software | Configurable compatibility using participant answers | Five visible engineering criteria on synthetic profiles | How do weights affect acceptance? |
| [People Skills AI Inference engine](https://learn.microsoft.com/copilot/microsoft-365/people-skills-ai-inferencing), Microsoft | Infers skill profiles from activity and profile signals | Uses direct proficiency entries | How should disputed inferences be handled? |
| [Cardinal Health mentoring case study](https://cdn.live.mentorcliq.com/uploads/2022/04/Cardinal-Health-Mentoring-Case-Study-Conducted-by-APQC.pdf), APQC via MentorcliQ | Availability and mentor shortlisting | Top five with a local slot limit | What happens during demand spikes? |
| [Fall 2026 Cohort program overview](https://ase.chronus.com/p/p2), ASE via Chronus, 2026 | Six-month one-to-one mentorship cohort | Simulates engineering milestones locally | Which cohort length supports completion? |

Together and the APQC case are closest to mentor selection. Microsoft illustrates a different way to populate skill data. The ASE program illustrates cohort operations. These comparisons describe the cited material only and do not establish which features a vendor lacks.
