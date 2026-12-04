#!/bin/zsh
# Generate every missing image for art/v3 (one codex $imagegen call per prompt file), 4 at a time.
cd ${0:A:h}
gen() {
  local n=$1 out=$PWD/art/v3/raw/$1.png
  [[ -s $out ]] && { echo "SKIP $n"; return; }
  local p="Use your built-in \$imagegen skill to generate exactly ONE image.
$(cat art/v3/prompts/$n.txt)
Save the PNG at $out and reply with the exact output path. Do not write a drawing script and do not post-process; use only the built-in image generation. Use the Codex subscription only; no paid API fallback."
  codex exec --skip-git-repo-check --sandbox workspace-write -C $PWD/art/v3 "$p" </dev/null > art/v3/logs/$n.log 2>&1
  [[ -s $out ]] && echo "OK $n" || echo "FAIL $n"
}
for f in art/v3/prompts/*.txt; do echo ${f:t:r}; done | while read n; do
  while (( $(jobs -r | wc -l) >= 4 )); do sleep 2; done
  gen $n &
done
wait; echo DONE
