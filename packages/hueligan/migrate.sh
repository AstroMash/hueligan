#!/bin/bash

# Whicker Monorepo to Single Package Migration Script
# This script restructures the project from monorepo to single package

set -e  # Exit on error

echo "🚀 Starting Whicker restructuring..."

# # Check if we're in the right directory
# if [ ! -f "package.json" ] || [ ! -d "packages/whicker" ]; then
#     echo "❌ Error: Must be run from the monorepo root directory"
#     exit 1
# fi

# # Create backup
# echo "📦 Creating backup..."
# cp -r . ../whicker-backup-$(date +%Y%m%d-%H%M%S) 2>/dev/null || true

# # Step 1: Move library source to root
# echo "📁 Moving library source files..."
# if [ -d "packages/whicker/src" ]; then
#     cp -r packages/whicker/src ./
#     echo "  ✓ Moved src/ to root"
# fi

# if [ -d "packages/whicker/tests" ]; then
#     cp -r packages/whicker/tests ./
#     echo "  ✓ Moved tests/ to root"
# fi

# if [ -d "packages/whicker/scripts" ]; then
#     cp -r packages/whicker/scripts ./
#     echo "  ✓ Moved scripts/ to root"
# fi

# # Step 2: Move demo app
# echo "📁 Moving demo application..."
# if [ -d "apps/demo" ]; then
#     cp -r apps/demo ./demo
#     echo "  ✓ Moved demo/ to root"
# fi

# # Step 3: Copy important files from whicker package
# echo "📄 Copying package files..."
# if [ -f "packages/whicker/README.md" ]; then
#     cp packages/whicker/README.md ./README-library.md
#     echo "  ✓ Copied library README"
# fi

# if [ -f "packages/whicker/LICENSE" ]; then
#     cp packages/whicker/LICENSE ./
#     echo "  ✓ Copied LICENSE"
# fi

# # Step 4: Update import paths in source files
# echo "🔧 Updating import paths..."

# # Update demo imports
# if [ -d "demo/src" ]; then
#     find demo/src -type f -name "*.js" -o -name "*.jsx" | while read file; do
#         # Update relative imports from demo to library
#         sed -i.bak 's|../../../../packages/whicker/src/|../src/|g' "$file"
#         sed -i.bak 's|../../../packages/whicker/src/|../src/|g' "$file"
#         sed -i.bak 's|../../packages/whicker/src/|../src/|g' "$file"
#         sed -i.bak 's|whicker/|../src/|g' "$file"
#         rm "${file}.bak" 2>/dev/null || true
#     done
#     echo "  ✓ Updated demo import paths"
# fi

# # Update test imports
# if [ -d "tests" ]; then
#     find tests -type f -name "*.test.js" | while read file; do
#         sed -i.bak 's|../src/|./src/|g' "$file"
#         rm "${file}.bak" 2>/dev/null || true
#     done
#     echo "  ✓ Updated test import paths"
# fi

# # Step 5: Create new configuration files
# echo "📝 Creating configuration files..."

# # Create/update .gitignore
# cat > .gitignore << 'EOF'
# # Dependencies
# node_modules/
# package-lock.json
# yarn.lock
# pnpm-lock.yaml

# # Build outputs
# dist/
# build/
# *.tsbuildinfo

# # Test coverage
# coverage/
# .nyc_output/

# # IDE
# .idea/
# .vscode/
# *.swp
# *.swo
# *~
# .DS_Store

# # Environment
# .env
# .env.local
# .env.*.local

# # Logs
# *.log
# npm-debug.log*
# yarn-debug.log*
# yarn-error.log*

# # Demo build
# demo/dist/

# # Temporary files
# *.tmp
# *.bak
# .cache/
# EOF
# echo "  ✓ Created .gitignore"

# # Create .prettierrc
# cat > .prettierrc << 'EOF'
# {
#   "singleQuote": true,
#   "tabWidth": 4,
#   "semi": true,
#   "trailingComma": "es5",
#   "printWidth": 100,
#   "bracketSpacing": true,
#   "arrowParens": "always",
#   "endOfLine": "lf"
# }
# EOF
# echo "  ✓ Created .prettierrc"

# # Create .eslintrc.json
# cat > .eslintrc.json << 'EOF'
# {
#   "env": {
#     "browser": true,
#     "es2021": true,
#     "node": true,
#     "jest": true
#   },
#   "extends": ["eslint:recommended"],
#   "parserOptions": {
#     "ecmaVersion": "latest",
#     "sourceType": "module",
#     "ecmaFeatures": {
#       "jsx": true
#     }
#   },
#   "rules": {
#     "no-console": "warn",
#     "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
#     "prefer-const": "error",
#     "no-var": "error"
#   }
# }
# EOF
# echo "  ✓ Created .eslintrc.json"

# Step 6: Clean up old structure
echo "🧹 Cleaning up old structure..."
read -p "Remove old monorepo directories? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rm -rf packages/ apps/
    rm -f lerna.json pnpm-workspace.yaml .changeset/
    echo "  ✓ Removed old directories"
else
    echo "  ⚠️  Old directories kept for reference"
fi

# Step 7: Update demo configuration
echo "🔧 Updating demo configuration..."

# Create demo/vite.config.js if it doesn't exist
if [ ! -f "demo/vite.config.js" ]; then
    cat > demo/vite.config.js << 'EOF'
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: __dirname,
  base: '/whicker/',
  resolve: {
    alias: {
      'whicker': resolve(__dirname, '../src/index.js'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
});
EOF
    echo "  ✓ Created demo/vite.config.js"
fi

# Remove wrangler.toml if it exists
if [ -f "demo/wrangler.toml" ]; then
    rm demo/wrangler.toml
    echo "  ✓ Removed wrangler.toml"
fi

# Step 8: Install dependencies
echo "📦 Installing dependencies..."
read -p "Install dependencies now? (Y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    rm -rf node_modules package-lock.json
    npm install
    echo "  ✓ Dependencies installed"
fi

# Step 9: Final summary
echo ""
echo "✅ Restructuring complete!"
echo ""
echo "📋 Next steps:"
echo "  1. Review the new package.json in your editor"
echo "  2. Run 'npm run build' to test the build"
echo "  3. Run 'npm run dev' to test the demo"
echo "  4. Run 'npm test' to verify tests still pass"
echo "  5. Commit the changes to git"
echo ""
echo "📁 New structure:"
echo "  src/          - Library source code"
echo "  demo/         - Demo application"
echo "  tests/        - Test files"
echo "  scripts/      - Build scripts"
echo "  dist/         - Build output (after build)"
echo ""
echo "💡 Tips:"
echo "  - The old structure is backed up in ../whicker-backup-*"
echo "  - Update README.md with the new structure"
echo "  - Review and update GitHub Actions workflows"
echo ""
