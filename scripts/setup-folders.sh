#!/bin/bash

# Script to create placeholder folders for product images and drawings
# This creates the folder structure so the seed script can run successfully

echo "📁 Creating folder structure for house plan assets..."

# Create product image folders
mkdir -p assets/images/products/modern-villa
mkdir -p assets/images/products/traditional-home
mkdir -p assets/images/products/cozy-cottage
mkdir -p assets/images/products/luxury-estate
mkdir -p assets/images/products/ranch-style

# Create drawing folders
mkdir -p assets/drawings/modern-villa
mkdir -p assets/drawings/traditional-home
mkdir -p assets/drawings/cozy-cottage
mkdir -p assets/drawings/luxury-estate
mkdir -p assets/drawings/ranch-style

echo "✅ Folders created!"
echo ""
echo "📋 Next steps:"
echo "1. Add your product images to: assets/images/products/[product-name]/thumbnail.jpg"
echo "2. Add your drawing PDFs to: assets/drawings/[product-name]/"
echo "   - architecture.pdf"
echo "   - structural.pdf"
echo "   - electrical.pdf"
echo "   - plumbing.pdf"
echo ""
echo "3. Run the seed script: pnpm tsx scripts/seed-products.ts"
echo ""
echo "📝 For now, placeholder text will show if images are missing."
