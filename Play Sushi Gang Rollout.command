#!/bin/zsh
cd "${0:A:h}" || exit 1
NODE=""
for file in "$(command -v node)" "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" "/Applications/ChatGPT.app/Contents/Resources/node" /opt/homebrew/bin/node /usr/local/bin/node; do
  if [[ -x "$file" ]] && "$file" -e 'process.exit(Number(process.versions.node.split(".")[0])>=20?0:1)' 2>/dev/null; then
    NODE="$file"
    break
  fi
done
if [[ -z "$NODE" ]]; then echo "Please install Node.js 20+ to play."; read; exit 1; fi
export PORT="${PORT:-8766}"
while curl --noproxy "*" --connect-timeout 1 --max-time 2 -s -o /dev/null "http://127.0.0.1:$PORT/"; do
  if curl --noproxy "*" --connect-timeout 1 --max-time 2 -fs "http://127.0.0.1:$PORT/" | grep -q '<title>Sushi Gang Rollout</title>'; then
    if [[ -z "$SUSHI_HEADLESS" ]]; then open "http://127.0.0.1:$PORT/"; fi
    exit 0
  fi
  (( PORT++ ))
done
if [[ -z "$SUSHI_HEADLESS" ]]; then
  (sleep 1; open "http://127.0.0.1:$PORT/") &
fi
exec "$NODE" server.js
