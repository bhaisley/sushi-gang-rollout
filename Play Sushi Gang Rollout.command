#!/bin/zsh
cd "${0:A:h}" || exit 1
NODE="$(command -v node)"
for file in "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" "/Applications/ChatGPT.app/Contents/Resources/node" /opt/homebrew/bin/node /usr/local/bin/node; do
  if [[ -z "$NODE" && -x "$file" ]]; then NODE="$file"; fi
done
if [[ -z "$NODE" ]]; then echo "Please install Node.js 20+ to play."; read; exit 1; fi
export PORT="${PORT:-8766}"
while curl --connect-timeout 1 -s -o /dev/null "http://127.0.0.1:$PORT/"; do
  if curl --connect-timeout 1 -fs "http://127.0.0.1:$PORT/" | grep -q 'Sushi Gang Rollout'; then
    if [[ -z "$SUSHI_HEADLESS" ]]; then open "http://127.0.0.1:$PORT/"; fi
    exit 0
  fi
  (( PORT++ ))
done
if [[ -z "$SUSHI_HEADLESS" ]]; then
  (sleep 1; open "http://127.0.0.1:$PORT/") &
fi
exec "$NODE" server.js
