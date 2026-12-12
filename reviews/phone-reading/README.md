# Report and knowledge-base release evidence

The [approved plan](../../plans/phone-reading-reflow-sol.md) describes the two releases. The [independent review](independent-review.md) records the Thai reading tasks and accessibility checks on the revised candidate.

The report’s desktop grid places argument and evidence beside each other. On the phone, one column puts the title and subject first, with PDF actions and topic jumps below. The numbered sections keep claims beside their qualifications and figures. The knowledge base keeps the process, outcome counts and interpretation above the lookup. A link from the verification heading takes a reader straight to the table. The code rows and their source travel together.

## Measured behavior

| Check | Baseline | Revised |
| --- | ---: | ---: |
| Report horizontal overflow at 195 CSS px, closed or expanded | 104 px | 0 px |
| Report at 390 × 844, default | 12.0 screens | 12.0 screens |
| KB at 390 × 844, default | 16.4 screens | About 14.5 screens |
| KB code rows | 15 | 15 |

Restoring the twelve-track report grid in local Chrome reproduces the 104 px spill. The owner’s reading budgets are 13 screens for the report and 20 for the knowledge base. These observations use the default disclosure state. The report keeps nine question rows and nine source entries. The independent reviewer checked the full printed content with both disclosures open and closed.

## Reproduce

```sh
cd app && npm test -- --test-concurrency=1
```

In another shell from the repository root, run the origin with `PORT=4918 node app/server.js`. Then run the following checks.

```sh
python3 tools/review-phone-reading.py http://127.0.0.1:4918 --falsify
node app/tools/check-visual.mjs --url http://127.0.0.1:4918
node .non-slop/bin/non-slop.mjs scan .
python3 tools/cost_model.py --check
```

The initial clean checkout rejected a current tap PDF because Git assigned a later mtime to its HTML. The print scripts now record fingerprints from the page, its linked styles and scripts, declared render inputs, and the output. The archived baseline and revised reports each contain six pages, the deck eight, and the tap guide one.

## Published revisions

- Baseline `d0b3020` was verified against 25 public responses. The 195 px reflow repair followed in release B. [Baseline hashes](baseline-public.json)
- Release B `3077425` matched 26 responses on staging, the origin and the public site. The linked source document also matched the repository copy. Two independent demo sessions passed on each release. [Public hashes](public-results.json)
- The final run passed all 43 unit and integration tests and reported zero visual gate failures. The two height observations were inside their recorded budgets. The cost model and the Non-Slop scan passed. [Visual gate results](visual-gate.json)
