# Evaluation results

| Writer | Business | Sections | First pass | Repaired | Fallback | Ungrounded | ms |
|---|---|---|---|---|---|---|---|
| mock | cafe | 5 | 5 | 0 | 0 | 0/1 | 7.2 |
| mock | salon | 5 | 5 | 0 | 0 | 0/1 | 0.9 |
| mock | coaching | 5 | 5 | 0 | 0 | 0/1 | 2.7 |
| mock | sparse-adversarial | 2 | 2 | 0 | 0 | 0/1 | 0.2 |
| invents once | cafe | 5 | 0 | 5 | 0 | 0/1 | 0.6 |
| invents once | salon | 5 | 0 | 5 | 0 | 0/1 | 0.2 |
| invents once | coaching | 5 | 0 | 5 | 0 | 0/1 | 0.3 |
| invents once | sparse-adversarial | 2 | 0 | 2 | 0 | 0/1 | 0.1 |
| always invents | cafe | 5 | 0 | 0 | 5 | 0/1 | 0.4 |
| always invents | salon | 5 | 0 | 0 | 5 | 0/1 | 0.3 |
| always invents | coaching | 5 | 0 | 0 | 5 | 0/1 | 0.3 |
| always invents | sparse-adversarial | 2 | 0 | 0 | 2 | 0/1 | 0.1 |

Cost per site: 0 (no real model was called).

**Read this with care.** The mock writer is rule-based, so its pass rate says nothing about a real model. The two faulty writers only show that repair and fallback work for an invented number and a banned word. The checker compares numbers and a word list; it cannot catch every invented claim written in plain words.
