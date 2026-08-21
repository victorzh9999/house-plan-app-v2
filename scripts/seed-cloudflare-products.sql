INSERT OR IGNORE INTO products
  (id, name, description, category, price, imageUrl, specifications, isFeatured, createdAt, updatedAt)
VALUES
  (1, 'Modern Villa 3BR', 'A 3-bedroom modern villa with open living spaces, large windows, a master suite, and covered outdoor patio.', 'standard', 49999.00, '/assets/images/products/modern-villa/Screenshot-2026-04-07-at-11.46.52---AM.png', '{"bedrooms":3,"bathrooms":2.5,"sqft":2400,"stories":2,"garage":2,"style":"Modern Contemporary","lotSize":"50 x 100","features":["Open floor plan","Master suite","Walk-in closets","Covered patio","Two-car garage"]}', 1, CAST(strftime('%s','now') AS INTEGER), CAST(strftime('%s','now') AS INTEGER)),
  (2, 'Traditional Family Home 4BR', 'A classic 4-bedroom family home with a formal dining room, fireplace, front porch, and family-focused layout.', 'standard', 39999.00, NULL, '{"bedrooms":4,"bathrooms":3,"sqft":2800,"stories":2,"garage":2,"style":"Traditional","lotSize":"60 x 110","features":["Formal dining room","Fireplace","Front porch","Bonus room","Laundry room"]}', 0, CAST(strftime('%s','now') AS INTEGER), CAST(strftime('%s','now') AS INTEGER)),
  (3, 'Cozy Cottage 2BR', 'A compact 2-bedroom cottage with rustic appeal, efficient living space, and a covered front porch.', 'standard', 29999.00, '/assets/images/products/cozy-cottage/image029.png', '{"bedrooms":2,"bathrooms":1.5,"sqft":1200,"stories":1,"garage":1,"style":"Cottage/Rustic","lotSize":"40 x 80","features":["Front porch","Open kitchen/living","Vaulted ceilings","Efficient layout","Single-car garage"]}', 1, CAST(strftime('%s','now') AS INTEGER), CAST(strftime('%s','now') AS INTEGER)),
  (4, 'Luxury Estate 5BR', 'A 5-bedroom luxury estate concept with premium spaces for entertaining, family living, and high-end finishes.', 'standard', 89999.00, NULL, '{"bedrooms":5,"bathrooms":4.5,"sqft":4500,"stories":2,"garage":3,"style":"Luxury Modern","lotSize":"0.5 acre","features":["Gourmet kitchen","Home theater","Wine cellar","Pool and spa","Outdoor kitchen"]}', 0, CAST(strftime('%s','now') AS INTEGER), CAST(strftime('%s','now') AS INTEGER)),
  (5, 'Ranch Style 3BR', 'A single-story 3-bedroom ranch plan with an open concept layout, covered patio, and accessible design.', 'standard', 44999.00, NULL, '{"bedrooms":3,"bathrooms":2,"sqft":1900,"stories":1,"garage":2,"style":"Ranch","lotSize":"55 x 95","features":["Single story","Split bedroom layout","Open concept","Covered patio","Accessible design"]}', 0, CAST(strftime('%s','now') AS INTEGER), CAST(strftime('%s','now') AS INTEGER));

INSERT OR IGNORE INTO productImages
  (id, productId, imageUrl, isMain, "order", type, createdAt)
VALUES
  (1, 1, '/assets/images/products/modern-villa/Screenshot-2026-04-07-at-11.46.52---AM.png', 1, 0, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (2, 1, '/assets/images/products/modern-villa/Screenshot-2026-04-07-at-3.08.27---PM.png', 0, 1, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (3, 1, '/assets/images/products/modern-villa/Screenshot-2026-04-07-at-3.09.29---PM.png', 0, 2, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (4, 1, '/assets/images/products/modern-villa/Screenshot-2026-04-07-at-3.26.34---PM.png', 0, 3, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (5, 3, '/assets/images/products/cozy-cottage/image029.png', 1, 0, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (6, 3, '/assets/images/products/cozy-cottage/image030.png', 0, 1, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (7, 3, '/assets/images/products/cozy-cottage/1768014108562-870907873.jpg', 0, 2, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (8, 3, '/assets/images/products/cozy-cottage/1768014127545-390741792.jpg', 0, 3, 'image', CAST(strftime('%s','now') AS INTEGER)),
  (9, 3, '/assets/images/products/cozy-cottage/IMG_1236.JPG', 0, 4, 'image', CAST(strftime('%s','now') AS INTEGER));

INSERT OR IGNORE INTO drawings
  (id, productId, type, fileUrl, createdAt)
VALUES
  (1, 1, 'architecture', '/assets/drawings/modern-villa/architecture.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (2, 1, 'structural', '/assets/drawings/modern-villa/structural.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (3, 1, 'electrical', '/assets/drawings/modern-villa/electrical.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (4, 1, 'plumbing', '/assets/drawings/modern-villa/plumbing.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (5, 2, 'architecture', '/assets/drawings/traditional-home/architecture.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (6, 2, 'structural', '/assets/drawings/traditional-home/structural.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (7, 2, 'electrical', '/assets/drawings/traditional-home/electrical.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (8, 2, 'plumbing', '/assets/drawings/traditional-home/plumbing.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (9, 3, 'architecture', '/assets/drawings/cozy-cottage/architecture.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (10, 3, 'structural', '/assets/drawings/cozy-cottage/structural.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (11, 3, 'electrical', '/assets/drawings/cozy-cottage/electrical.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (12, 3, 'plumbing', '/assets/drawings/cozy-cottage/plumbing.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (13, 4, 'architecture', '/assets/drawings/luxury-estate/architecture.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (14, 4, 'structural', '/assets/drawings/luxury-estate/structural.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (15, 4, 'electrical', '/assets/drawings/luxury-estate/electrical.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (16, 4, 'plumbing', '/assets/drawings/luxury-estate/plumbing.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (17, 5, 'architecture', '/assets/drawings/ranch-style/architecture.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (18, 5, 'structural', '/assets/drawings/ranch-style/structural.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (19, 5, 'electrical', '/assets/drawings/ranch-style/electrical.pdf', CAST(strftime('%s','now') AS INTEGER)),
  (20, 5, 'plumbing', '/assets/drawings/ranch-style/plumbing.pdf', CAST(strftime('%s','now') AS INTEGER));
