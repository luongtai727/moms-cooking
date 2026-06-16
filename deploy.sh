#!/bin/bash
# ==============================================================================
# AUTOMATED DEPLOYMENT SCRIPT FOR MOM'S COOKING
# ==============================================================================

# Exit on any error
set -e

echo "=========================================================="
echo "🚀 Starting Mom's Cooking VPS Deployment..."
echo "=========================================================="

# 1. Check & Install Node.js if missing
if ! command -v node &> /dev/null; then
    echo "📦 Node.js not found. Installing Node.js 20.x..."
    sudo apt-get update -y
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo "✓ Node.js installed: $(node -v)"
else
    echo "✓ Node.js is already installed: $(node -v)"
fi

# 2. Check & Install PM2 if missing
if ! command -v pm2 &> /dev/null; then
    echo "📦 PM2 not found. Installing PM2 globally..."
    sudo npm install -y pm2 -g
    echo "✓ PM2 installed"
else
    echo "✓ PM2 is already installed: $(pm2 -v)"
fi

# 3. Pull latest updates from Git
echo "📥 Fetching latest code from GitHub..."
git pull origin main

# 4. Install dependencies
echo "🛠️ Installing dependencies for Root, Server, and Client..."
npm run install-all

# 5. Build the React Client
echo "🏗️ Building React frontend static assets..."
cd client
# Use a safe memory limit (512MB) for Vite build to prevent crashing 1GB RAM VPS instances
NODE_OPTIONS="--max-old-space-size=512" npm run build
cd ..

# 6. Initialize environment variables (.env) if missing
if [ ! -f .env ]; then
    echo "⚙️ Creating production .env file..."
    echo "PORT=5000" > .env
    echo "NODE_ENV=production" >> .env
    
    # Generate a random 32-byte JWT secret
    JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
    echo "JWT_SECRET=$JWT_SECRET" >> .env
    
    echo "✓ Created .env with random JWT_SECRET."
else
    echo "✓ .env file already exists."
fi

# 7. Start/Restart the application using PM2
echo "⚡ Starting/Restarting application process in PM2..."
if pm2 show moms-cooking >/dev/null 2>&1; then
    echo "🔄 Process exists. Restarting moms-cooking..."
    pm2 restart moms-cooking
else
    echo "▶️ Starting moms-cooking for the first time..."
    pm2 start server/server.js --name "moms-cooking"
fi

# Save the PM2 list to restart on system boot
echo "💾 Saving PM2 process configurations..."
pm2 save

echo "=========================================================="
echo "🎉 DEPLOYMENT SUCCESSFUL!"
echo "=========================================================="
echo "🌐 Your application is running on port 5000."
echo "   Access it locally at: http://localhost:5000"
echo "   Or via VPS Public IP: http://160.191.50.107:5000"
echo ""
echo "📊 Command tools:"
echo "   - View status: pm2 status"
echo "   - View logs: pm2 logs moms-cooking"
echo "   - Restart app: pm2 restart moms-cooking"
echo "=========================================================="
