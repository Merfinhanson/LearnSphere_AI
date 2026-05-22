# LearnSphere AI - Modern Design System

## 🎨 Design Overview

LearnSphere AI has been completely redesigned into a premium, modern SaaS-style learning platform with a focus on clean aesthetics, smooth interactions, and professional polish.

---

## 🎯 Color Palette

### Primary Gradient
- **Start**: `#4F46E5` (Deep Indigo)
- **End**: `#06B6D4` (Electric Cyan)
- Used for: Primary buttons, hero sections, gradients

### Secondary Gradient
- **Start**: `#A78BFA` (Soft Purple)
- **End**: `#22D3EE` (Neon Cyan)
- Used for: Accents, highlights

### Dark Mode (Default)
- **Background**: `#0F172A` (Deep Navy)
- **Secondary BG**: `#1E293B` (Slate)
- **Text Primary**: `#E5E7EB` (Light Gray)
- **Text Secondary**: `#9CA3AF` (Medium Gray)

### Light Mode
- **Background**: `#F9FAFB` (Off White)
- **Secondary BG**: `#F3F4F6` (Light Gray)
- **Text Primary**: `#0F172A` (Dark Navy)
- **Text Secondary**: `#6B7280` (Gray)

---

## 🔤 Typography

### Fonts
- **Headings**: Poppins (600-700 weight)
- **Body**: Inter (400-500 weight)
- **Code**: JetBrains Mono

### Sizes
- **H1**: 48px (3rem) - Page titles
- **H2**: 36px (2.25rem) - Section titles
- **H3**: 24px (1.5rem) - Card titles
- **Body**: 16px (1rem)
- **Small**: 14px (0.875rem)
- **Tiny**: 12px (0.75rem)

### Line Height
- Headings: 1.2
- Body: 1.6
- Compact: 1.4

---

## 🎨 Component System

### Buttons

#### Primary Button
```jsx
<PrimaryButton icon={ArrowRight}>
  Get Started
</PrimaryButton>
```
- Gradient: Indigo → Cyan
- Hover: Scale 1.05 + enhanced shadow
- Active: Scale 0.95
- Disabled: Opacity 50%

#### Secondary Button
```jsx
<SecondaryButton>
  Learn More
</SecondaryButton>
```
- Background: Slate 800/60
- Border: Slate 700/60
- Hover: Scale 1.05

#### Ghost Button
```jsx
<GhostButton icon={Settings}>
  Settings
</GhostButton>
```
- No background
- Hover: Background slate 800/50

### Cards

#### Interactive Card
```jsx
<div className="card-interactive">
  Content
</div>
```
- Glass effect with blur
- Hover: Scale 1.03 + lift effect (-2px)
- Border: Indigo 500/10
- Smooth transitions

#### Stat Card
```jsx
<StatCard
  icon={Users}
  label="Total Students"
  value="1,234"
  gradient="from-indigo-600 to-purple-600"
  trend="+12%"
  positive={true}
/>
```

### Input Fields

#### Text Input
```jsx
<TextInput
  label="Email"
  placeholder="Enter your email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={error}
  icon={Mail}
/>
```
- Background: Slate 900/40
- Border: Slate 700/40
- Focus: Ring indigo 500/60
- Smooth transitions

#### Password Input
```jsx
<PasswordInput
  label="Password"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  showToggle={true}
/>
```
- Toggle visibility button
- Same styling as text input

---

## ✨ Animations

### Page Load
- Fade in + slight upward motion (20px)
- Duration: 0.6s
- Easing: ease-out

### Button Hover
- Scale: 1.05
- Shadow: Enhanced
- Duration: 0.3s

### Button Click
- Scale: 0.95
- Duration: 0.1s

### Card Hover
- Scale: 1.02-1.03
- Translate Y: -4px to -8px
- Shadow: Enhanced
- Duration: 0.3s

### Scroll Reveal
- Fade in + slide up
- Staggered children (0.1s delay)
- Trigger: On viewport enter

### Navbar
- Sticky transition: Smooth
- Background: Transparent → Solid on scroll
- Duration: 0.3s

---

## 🧩 Layout System

### Max Width
- Container: 1200px (max-w-7xl)
- Padding: 24px-32px

### Spacing
- Section gap: 32px
- Component gap: 16px-24px
- Card padding: 24px

### Grid
- Desktop: 4 columns
- Tablet: 2 columns
- Mobile: 1 column

---

## 🌙 Dark Mode

### Implementation
- Toggle button in navbar
- Smooth transition (0.3s)
- Persisted in localStorage
- All components support both modes

### Color Adjustments
- Text: Light gray ↔ Dark navy
- Background: Deep navy ↔ Off white
- Borders: Adjusted opacity
- Shadows: Adjusted for contrast

---

## 📱 Responsive Design

### Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile Optimizations
- Hamburger menu (mobile only)
- Stacked layout
- Touch-friendly buttons (44px min)
- Simplified navigation

---

## 🎯 Key Features

### 1. Modern Navbar
- Sticky on scroll
- Transparent initially
- Solid background on scroll
- Smooth animations
- Mobile menu support
- User profile dropdown

### 2. Landing Page
- Hero section with gradient
- Feature cards with hover effects
- Stats section
- CTA section
- Animated background orbs

### 3. Dashboard
- Stat cards with trends
- Recent evaluations table
- Progress bars with animations
- Empty states

### 4. Glass Morphism
- Backdrop blur: 20px
- Border: Indigo 500/15
- Shadow: Soft glow effect
- Smooth transitions

### 5. Gradient Text
- Primary: Indigo → Cyan
- Warm: Amber → Orange
- Cool: Cyan → Blue
- Applied to headings

---

## 🚀 Performance

### Optimizations
- Lazy loading components
- Optimized animations (GPU accelerated)
- Smooth scrolling
- Efficient re-renders
- Minimal CSS

### Animation Performance
- Use `transform` and `opacity` only
- Avoid layout shifts
- GPU acceleration enabled
- Smooth 60fps animations

---

## 📦 Component Library

### Available Components

#### UI Components
- `PrimaryButton` - Main CTA button
- `SecondaryButton` - Secondary action
- `GhostButton` - Minimal button
- `IconButton` - Icon-only button
- `TextInput` - Text field
- `PasswordInput` - Password field
- `SelectInput` - Dropdown
- `TextArea` - Multi-line input

#### Card Components
- `StatCard` - Statistics display
- `FeatureCard` - Feature showcase
- `EvaluationCard` - Evaluation display
- `EmptyState` - Empty state UI

#### Layout Components
- `ModernNavbar` - Top navigation
- `ModernDashboard` - Dashboard layout
- `Layout` - Main app layout

---

## 🎨 Usage Examples

### Creating a Feature Card
```jsx
import { FeatureCard } from '@/components/ui/ModernCard';
import { Brain } from 'lucide-react';

<FeatureCard
  icon={Brain}
  title="AI-Powered Evaluation"
  description="Intelligent assessment system"
  gradient="from-indigo-600 to-purple-600"
/>
```

### Creating a Button
```jsx
import { PrimaryButton } from '@/components/ui/ModernButton';
import { ArrowRight } from 'lucide-react';

<PrimaryButton icon={ArrowRight} onClick={handleClick}>
  Get Started
</PrimaryButton>
```

### Creating an Input
```jsx
import { TextInput } from '@/components/ui/ModernInput';
import { Mail } from 'lucide-react';

<TextInput
  label="Email Address"
  placeholder="Enter your email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  icon={Mail}
  error={emailError}
/>
```

---

## 🔄 Migration Guide

### Old → New
- `btn-primary` → `<PrimaryButton />`
- `input-field` → `<TextInput />`
- `card` → `<div className="card" />`
- `card-hover` → `<div className="card-interactive" />`

### Updated Routes
- `/teacher/dashboard` → `/app/teacher/dashboard`
- `/student/dashboard` → `/app/student/dashboard`
- `/` → Landing page (new)

---

## 📊 Design Metrics

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

### Border Radius
- sm: 8px
- md: 12px
- lg: 16px
- xl: 20px
- 2xl: 24px

### Shadow Scale
- sm: 0 1px 2px
- md: 0 4px 6px
- lg: 0 10px 15px
- xl: 0 20px 25px

---

## ✅ Checklist for New Pages

- [ ] Use `page-title` for main heading
- [ ] Use `section-title` for section headings
- [ ] Use `card-interactive` for clickable cards
- [ ] Add animations with `motion` from framer-motion
- [ ] Support both light and dark modes
- [ ] Mobile responsive (test on 375px)
- [ ] Accessible (ARIA labels, keyboard nav)
- [ ] Performance optimized (lazy load, memoize)

---

## 🎓 Design Philosophy

1. **Minimalism**: Clean, uncluttered interface
2. **Consistency**: Unified design language
3. **Interactivity**: Smooth, delightful animations
4. **Accessibility**: Inclusive design for all users
5. **Performance**: Fast, responsive experience
6. **Premium Feel**: Professional, polished appearance

---

## 📞 Support

For design questions or component requests, refer to this document or check the component library in `/components/ui/`.

---

**Last Updated**: April 2025
**Version**: 2.0 (Modern Redesign)
