# Human Evaluation Rubric (Offline)

Rate each generated `QuestionSet` on a 1–5 scale before approving prompt changes:

1. **Project Relevance (1–5)**: Are questions grounded strictly in the selected project's stated stack and features?
2. **Category Alignment (1–5)**: Do questions match the single chosen category (`Technical Fundamentals`, `Backend Implementation`, or `System Architecture`)?
3. **Fresher-Level Challenge (1–5)**: Are questions competitive for fresher interviews (neither trivial definitions nor senior-staff trivia)?
4. **No Invented Features (Pass/Fail)**: Does the output avoid assuming unmentioned tools/databases? For System Architecture, are future ideas prefixed with `[Hypothetical Improvement]`?
5. **No Leakage of Answers/Hints (Pass/Fail)**: Are only questions returned (no answers, hints, or evaluation)?
