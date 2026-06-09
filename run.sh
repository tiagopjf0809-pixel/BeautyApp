#!/bin/zsh

echo "Stopping old processes..."
pkill -f "expo start" 2>/dev/null || true
pkill -f "ssh.*localhost.run\|nokey@" 2>/dev/null || true
pkill -f "cloudflared" 2>/dev/null || true
pkill -f "uvicorn" 2>/dev/null || true
sleep 2

# ── Backend ───────────────────────────────────────────────────────────────────
echo "Starting backend..."
cd /Users/tiagofranco/Downloads/LumiBeauty/backend
source .venv/bin/activate
nohup python3 -m uvicorn server:app --host 0.0.0.0 --port 8002 --reload > /tmp/backend.log 2>&1 &
sleep 4

# ── Backend tunnel (cloudflared) ──────────────────────────────────────────────
echo "Starting backend tunnel..."
nohup /tmp/cloudflared tunnel --url http://localhost:8002 --no-autoupdate > /tmp/cf-backend.log 2>&1 &
sleep 14

BACKEND_URL=$(grep -oE 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' /tmp/cf-backend.log | tail -1)
if [[ -z "$BACKEND_URL" ]]; then
  echo "ERROR: cloudflared tunnel failed. Check /tmp/cf-backend.log"
  exit 1
fi
echo "Backend: $BACKEND_URL"

# Update frontend .env with new backend URL
sed -i '' "s|EXPO_PUBLIC_BACKEND_URL=.*|EXPO_PUBLIC_BACKEND_URL=$BACKEND_URL|" \
  /Users/tiagofranco/Downloads/LumiBeauty/frontend/.env

# ── Metro (LAN — no sudo needed) ─────────────────────────────────────────────
echo "Starting Metro bundler..."
cd /Users/tiagofranco/Downloads/LumiBeauty/frontend
nohup npx expo start --lan --port 8081 --clear > /tmp/expo.log 2>&1 &
sleep 20

# Get LAN IP
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
HTTP=$(curl -o /dev/null -s -w '%{http_code}' --max-time 5 http://$LOCAL_IP:8081)
if [[ "$HTTP" != "200" ]]; then
  echo "Metro not ready yet, waiting 15 more seconds..."
  sleep 15
fi

# ── Summary ───────────────────────────────────────────────────────────────────
ENCODED_URL=$(python3 -c "import urllib.parse; print(urllib.parse.quote('exp://$LOCAL_IP:8081'))")

echo ""
echo "╔════════════════════════════════════════╗"
echo "║          LumiBeauty is running!        ║"
echo "╠════════════════════════════════════════╣"
echo "║ Backend : $BACKEND_URL"
echo "║ Metro   : http://$LOCAL_IP:8081"
echo "╠════════════════════════════════════════╣"
echo "║  📱 In Expo Go → Enter URL manually:  ║"
echo "║  exp://$LOCAL_IP:8081"
echo "╠════════════════════════════════════════╣"
echo "║  🔗 Or scan QR — open in browser:     ║"
echo "║  https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=$ENCODED_URL"
echo "╚════════════════════════════════════════╝"
echo ""
echo "Logs: tail -f /tmp/backend.log | /tmp/expo.log"
echo "Press Ctrl+C to stop Metro"
echo ""

# Keep Metro running in foreground so Ctrl+C stops it
wait
