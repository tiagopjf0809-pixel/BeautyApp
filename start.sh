#!/bin/bash
# ─────────────────────────────────────────────
#  LumiBeauty – one-command startup (eduroam / tunnel mode)
#  Run: bash /Users/tiagofranco/Downloads/LumiBeauty/start.sh
#
#  Why tunnels: this Mac is on eduroam, which isolates clients,
#  so the iPhone cannot reach the Mac's LAN IP. Everything must
#  go through public https tunnels (cloudflared).
# ─────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
BACKEND_DIR="$SCRIPT_DIR/backend"
CLOUDFLARED="/tmp/cloudflared"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "        ✨ LumiBeauty – Starting up"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Kill leftovers
pkill -f "uvicorn server:app" 2>/dev/null || true
pkill -f "expo start" 2>/dev/null || true
pkill -f "cloudflared tunnel" 2>/dev/null || true
sleep 2

# ── 1. Start backend ─────────────────────────
echo "→ Starting backend on port 8001..."
cd "$BACKEND_DIR"
nohup python3 -m uvicorn server:app --host 0.0.0.0 --port 8001 > /tmp/lb-backend.log 2>&1 &
BACKEND_PID=$!
for i in $(seq 1 20); do
  curl -s http://localhost:8001/api/ > /dev/null 2>&1 && break; sleep 1
done
curl -s http://localhost:8001/api/ | grep -q "ok" \
  && echo "  ✅ Backend ready" \
  || echo "  ⚠️  Backend issue — check /tmp/lb-backend.log"

# ── 2. Backend tunnel ─────────────────────────
echo "→ Opening backend tunnel..."
rm -f /tmp/lb-bt.log
"$CLOUDFLARED" tunnel --url http://localhost:8001 --no-autoupdate > /tmp/lb-bt.log 2>&1 &
BTUNNEL_PID=$!
BACKEND_URL=""
for i in $(seq 1 30); do
  BACKEND_URL=$(grep -o 'https://[a-zA-Z0-9-]*\.trycloudflare\.com' /tmp/lb-bt.log 2>/dev/null | head -1)
  [ -n "$BACKEND_URL" ] && break; printf "."; sleep 1
done
echo ""
echo "  ✅ Backend API: $BACKEND_URL"
echo "EXPO_PUBLIC_BACKEND_URL=$BACKEND_URL" > "$FRONTEND_DIR/.env"

# ── 3. Metro tunnel FIRST (need its https URL before starting Metro) ──────
echo "→ Opening Metro tunnel on port 8081..."
rm -f /tmp/lb-mt.log
"$CLOUDFLARED" tunnel --url http://localhost:8081 --no-autoupdate > /tmp/lb-mt.log 2>&1 &
MTUNNEL_PID=$!
METRO_URL=""
for i in $(seq 1 30); do
  METRO_URL=$(grep -o 'https://[a-zA-Z0-9-]*\.trycloudflare\.com' /tmp/lb-mt.log 2>/dev/null | head -1)
  [ -n "$METRO_URL" ] && break; printf "."; sleep 1
done
echo ""
EXPO_HOST=$(echo "$METRO_URL" | sed 's|https://||')
EXP_URL="exp://$EXPO_HOST"
echo "  ✅ Metro tunnel: $METRO_URL"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "        ✅ LUMIBEAUTY IS RUNNING!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "  📡 Backend API : $BACKEND_URL"
echo "  📱 Expo Go URL : $EXP_URL"
echo ""
echo "  In Expo Go, scan the QR below. If scanning fails,"
echo "  tap 'Enter URL manually' and paste:  $EXP_URL"
echo ""

cleanup() {
  echo ""
  echo "→ Shutting down LumiBeauty..."
  kill $BACKEND_PID $BTUNNEL_PID $MTUNNEL_PID 2>/dev/null || true
  pkill -f "expo start" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# ── 4. Launch Metro in foreground with the tunnel as packager proxy ───────
# EXPO_PACKAGER_PROXY_URL makes Expo advertise the https tunnel (no port)
# in the manifest + QR, so Expo Go pulls the bundle through cloudflare.
cd "$FRONTEND_DIR"
EXPO_PACKAGER_PROXY_URL="$METRO_URL" npx expo start --port 8081
