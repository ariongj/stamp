#!/bin/bash
# Run one of the scripts here: ./run.sh prod.py 401 402   (PYTHON=… picks another interpreter)
cd "$(dirname "$0")" && exec "${PYTHON:-python3}" "$@"
