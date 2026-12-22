#!/bin/bash
# ./go.sh all | ids… — makes the product photos, four processes side by side
cd "$(dirname "$0")" || exit 1
./run.sh -c "from fabric import *; [base(n) for n in BASES]"
ids=("$@"); [ "$1" = all ] && ids=($(./run.sh prod.py ids))
for k in 0 1 2 3; do s=(); for ((i=k;i<${#ids[@]};i+=4)); do s+=(${ids[i]}); done; [ ${#s[@]} -gt 0 ] && ./run.sh prod.py "${s[@]}" & done; wait; ./run.sh prod.py index
