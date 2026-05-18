cd /Users/vzhang/Documents/house_plans_app && zip -r ~/Desktop/house_plans_app.zip . \
  -x "node_modules/*" \
  -x ".expo/*" \
  -x "web-dist/*" \
  -x "dist/*" \
  -x ".env" \
  -x "*.db" \
  -x ".DS_Store" \
  -x "homeup-deploy.zip" \
  -x ".git/*" \
  -x "ios/*" \
  -x "android/*" \
  -x "*.tsbuildinfo"

# 1. Unzip
unzip house_plans_app.zip -d house_plans_app
cd house_plans_app

# 2. Install dependencies
npm install -g npm
npm install

# 3. Create .env from the included example
cp .env.example .env
# Edit .env — at minimum set JWT_SECRET to a random string

# 4. Run database migrations & seed data
npm run db:push
npx tsx scripts/seed-products.ts

# 5. Start the app
npm run dev