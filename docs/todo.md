# House Plans Mobile App - TODO

## Core Features

### Authentication & User Management
- [x] User registration/login screen (via Manus OAuth)
- [x] User profile screen
- [x] Session management with secure token storage

### Navigation & Layout
- [x] Tab bar with 6 tabs (Home, Browse, Cart, Orders, Profile, Design, Modify)
- [x] Screen container components with safe area handling
- [x] Navigation between screens

### Home Screen
- [x] Hero banner with app branding
- [x] Three service cards (Standard Sets, Customized Design, Modification Service)
- [x] Featured plans carousel
- [x] Navigation to each service

### Standard House Plans
- [x] Browse/search screen with grid display
- [ ] Plan detail screen with multiple drawing tabs
- [ ] Architecture drawing view
- [ ] Structural drawing view
- [ ] Electrical drawing view
- [ ] Plumbing drawing view
- [ ] Plan specifications and description
- [x] Add to cart functionality (backend)
- [x] Price display

### Customized Design (LLM-Powered)
- [x] Requirements input form (bedrooms, bathrooms, size, style, budget)
- [x] Form validation
- [x] Submit to LLM for processing
- [x] Generated floor plan preview display
- [x] Add customized plan to cart
- [ ] Multiple revisions support

### Modification Service
- [x] Change request form
- [x] Submit modification request
- [x] Track modification status
- [ ] Upload drawings screen (camera/file picker)
- [ ] Download modified drawings

### Shopping Cart
- [x] Display cart items with details
- [x] Remove items from cart
- [x] Price calculation and summary
- [x] Proceed to checkout button
- [ ] Quantity adjustment UI

### Checkout & Payment
- [ ] Shipping/delivery information form
- [ ] Order summary review
- [ ] PayPal payment integration (placeholder)
- [ ] Payment processing
- [ ] Order confirmation screen
- [ ] Confirmation email

### Orders & Download Management
- [x] Orders list screen
- [x] Order status tracking
- [ ] Order details view
- [ ] Download links for purchased plans
- [ ] Invoice viewing
- [ ] Download history

### Database & Backend
- [x] User table schema
- [x] Product/Plans table schema
- [x] Orders table schema
- [x] Cart items table schema
- [x] Modification requests table schema
- [x] Customization requests table schema
- [x] API endpoints for all features
- [x] Database migrations

### LLM Integration
- [x] Server-side LLM API setup
- [x] Customization request processing
- [x] Floor plan generation logic
- [x] Response formatting and display

### Sample Data
- [x] Seed script for sample products
- [x] Sample house plans (4 standard plans)
- [x] Sample service offerings

### Payment Integration
- [ ] PayPal SDK setup
- [ ] Payment processing logic
- [ ] Transaction logging
- [ ] Refund handling

### UI/UX Polish
- [x] Consistent color scheme and branding (Blueprint Blue)
- [x] Loading states and spinners
- [x] Error handling and user feedback
- [x] Empty states for lists
- [ ] Haptic feedback on interactions
- [ ] Smooth animations and transitions

### Testing & Deployment
- [ ] Unit tests for core logic
- [ ] Integration tests for API calls
- [ ] End-to-end testing of user flows
- [ ] Performance optimization
- [ ] Security review (payment, auth)
- [ ] App icon and branding assets
- [ ] Final checkpoint before deployment
