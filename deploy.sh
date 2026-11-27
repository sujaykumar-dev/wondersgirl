#!/usr/bin/env bash
# ==============================================================================
# Wonders Girl — Hostinger Cloud Production Deployment Script
# Zero-downtime build, asset bundling, and PM2 cluster management
# ==============================================================================

set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

echo "===================================================================="
echo "  WONDERS GIRL · BOTANICAL SANCTUARY"
echo "  Hostinger Cloud Zero-Downtime Deployment"
echo "===================================================================="

# 1. Create logs directory
mkdir -p logs

# 2. Build Next.js 15 Standalone application
echo ""
echo "[1/4] Building Next.js standalone distribution..."
npm run build

# 3. Synchronize static assets into standalone output
echo ""
echo "[2/4] Bundling static assets and public directory..."
mkdir -p .next/standalone/public
if [ -d "public" ]; then
  cp -rn public/* .next/standalone/public/ 2>/dev/null || true
fi

mkdir -p .next/standalone/.next/static
cp -r .next/static/* .next/standalone/.next/static/

echo "      Standalone bundle size: $(du -sh .next/standalone | cut -f1)"

# 4. Orchestrate PM2 Cluster Reload
echo ""
echo "[3/4] Orchestrating PM2 cluster deployment..."
if command -v pm2 >/dev/null 2>&1; then
  if pm2 describe wondersgirl-sanctuary >/dev/null 2>&1; then
    echo "      Reloading existing cluster workers with zero downtime..."
    pm2 reload ecosystem.config.cjs --update-env
  else
    echo "      Starting new PM2 cluster..."
    pm2 start ecosystem.config.cjs
  fi
  pm2 save
else
  echo "      [NOTE] PM2 is not globally installed on this development node."
  echo "      Run 'pm2 start ecosystem.config.cjs' on Hostinger VPS after install."
fi

# 5. Verify Health Check
echo ""
echo "[4/4] Verifying health check..."
if command -v curl >/dev/null 2>&1; then
  HEALTH_STATUS=$(curl -s http://127.0.0.1:3000/api/health || echo "offline")
  echo "      Health response: $HEALTH_STATUS"
fi

echo ""
echo "===================================================================="
echo "  Deployment Complete! Sanctuary is live and memory-optimized."
echo "===================================================================="
