# Oracle Cloud Study

An offline web app that teaches Oracle Cloud Infrastructure and its Always Free tier: 24 short lessons, a step-by-step map of a small real server, a fault-finding drill, a free-tier calculator, spaced practice and a glossary.

No build step and no dependencies. Progress and the server address stay in the browser.

- `js/lessons.js` the lessons and questions
- `js/data.js` the server map, faults, limits, study order and glossary
- After any change: `node tools/stamp.js`, then `node --test test/*.test.js`, then push
- Try it locally: `python -m http.server 8123`

Oracle's limits were last checked on 25 December 2026. When they change, update `LIMITS` and `LIMITS_CHECKED` in `js/data.js`, and the lessons that quote them.

Not affiliated with Oracle.
