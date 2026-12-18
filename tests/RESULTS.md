# Nalam 1.1 regression results

On 18 December 2026, the same [50 synthetic sentences](negation.json) were run against version 1.0 (commit 7e400c9) and version 1.1. The cases were written to exercise negation, uncertainty and mixed statements during development. They are neither independent evaluation data nor clinical validation.

| Expected set of present symptoms matched exactly | 1.0 | 1.1 |
| --- | ---: | ---: |
| English | 8/20 | 20/20 |
| Tamil | 5/15 | 15/15 |
| Tanglish and mixed script | 4/15 | 15/15 |
| Total | 17/50 | 50/50 |

| Present label metric | 1.0 | 1.1 |
| --- | ---: | ---: |
| True positives | 7 | 40 |
| False positives | 2 | 0 |
| False negatives | 33 | 0 |
| Micro precision | 77.8% | 100.0% |
| Micro recall | 17.5% | 100.0% |
| Micro F1 | 28.6% | 100.0% |

Exact match ignores ordering. Micro metrics pool all positive symptom labels across sentences. A correct empty suggestion list counts toward exact match but adds no true positives. Version 1.0 had no separate negated or uncertain outputs, so these metrics compare present labels only. The regression suite checks all three output groups in 1.1.

Run the following from the repository root with Node.js 20 or later.

    node --test tests.cjs
    node tests/evaluate.cjs

To reproduce the baseline, save the original classifier to a temporary local file and pass its path to the evaluator.

    git show 7e400c9:dist/model.js > old-model.cjs
    node tests/evaluate.cjs ../old-model.cjs

The optional model path is resolved relative to the tests directory. Remove the temporary file after comparison. Add new synthetic examples before tuning the matching rules and keep real patient information out of this repository.
