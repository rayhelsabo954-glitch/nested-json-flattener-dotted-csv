# nested-json-flattener-dotted-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rayhelsabo954-glitch/nested-json-flattener-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rayhelsabo954-glitch/nested-json-flattener-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Fastest nested JSON flattener to dotted CSV in pure Node: one
JSON.parse, a path trie that caches dotted names and column indexes
so repeated shapes never rebuild path strings, null-prototype column
interning (a literal "a.b" key shares its column with a nested a.b,
and "__proto__" is an ordinary column), sparse per-row cell arrays,
default UTF-16 column sort, quote-only-when-needed fields, and one
joined LF-terminated write.

## Run it

```sh
node main.ts < sample.txt
```

Reads `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`) and writes the CSV
table to `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`). With no input
files it reads stdin and writes stdout. Input is a JSON array of
objects; nested plain objects flatten with '.' keys, arrays stay
compact JSON strings, null/missing fields are empty cells, and
columns sort lexicographically (JavaScript default string order).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
