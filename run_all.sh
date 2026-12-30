#!/bin/sh
# شغّلها من جذر المشروع: sh tests/run_all.sh  (محتاج Node.js)
for t in tests/*.test.js; do echo "== $t"; node "$t" | grep -E "PASS|FAIL|Error"; done
