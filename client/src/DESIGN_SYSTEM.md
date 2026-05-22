# Unified Design System

## 🎨 Color Palette

### Primary Colors
```
Primary:    #6366F1 (Indigo)
Secondary:  #8B5CF6 (Purple)
Accent:     #06B6D4 (Cyan)
```

### Background Colors
```
Background: #0F172A (Dark Navy)
Surface:    rgba(255,255,255,0.05) (Glass)
```

### Text Colors
```
Primary:    #E5E7EB (Light Gray)
Secondary:  #9CA3AF (Medium Gray)
```

### Status Colors
```
Danger:     #EF4444 (Red)
Success:    #10B981 (Green)
Warning:    #F59E0B (Orange)
```

---

## 🎨 Gradients

### Primary Gradient
```css
background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #06B6D4 100%);
```
**Usage**: Primary buttons, hero sections, highlights

### Danger Gradient
```css
background: linear-gradient(135deg, #EF4444 0%, #F97316 100%);
```
**Usage**: Delete buttons, error states, warnings

---

## 🧩 Components

### Button
```jsx
import { Button } from '@/components/ui';

// Primary (gradient + glow)
<Button variant="primary" onClick={handleClick}>
  Click Me
</Button>

// Secondary (outline)
<Button variant="secondary" onClick={handleClick}>
  Cancel
</Button>

// Danger (red/orange gradient)
<Button variant="danger" onClick={handleDelete}>
  Delete
</Button>
```

**Animations:**
- Hover: scale(1.05)
- Tap: scale(0.97)

---

### Card
```jsx
import { Card } from '@/components/ui';

<Card>
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>
```

**Features:**
- Glass morphism (backdrop blur)
- Rounded corners (xl)
- Subtle border
- Hover lift effect (translateY -5px)

---

### Input
```jsx
import { Input } from '@/components/ui';

<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

**Features:**
- Dark background
- Glow border on focus
- Error state support

---

## 🎬 Animations

### Page Transitions
```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4 }}
>
  {/* Page content */}
</motion.div>
```

### Button Animations
```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.97 }}
>
  Click Me
</motion.button>
```

### Card Animations
```jsx
<motion.div
  whileHover={{ y: -5 }}
  transition={{ duration: 0.3 }}
>
  {/* Card content */}
</motion.div>
```

---

## 📐 Spacing

### Padding
```
Small:  p-4  (16px)
Medium: p-6  (24px)
Large:  p-8  (32px)
```

### Margin
```
Small:  m-4  (16px)
Medium: m-6  (24px)
Large:  m-8  (32px)
```

### Gap
```
Small:  gap-2  (8px)
Medium: gap-4  (16px)
Large:  gap-6  (24px)
```

---

## 🔤 Typography

### Font Families
```
Headings: 'Sora', sans-serif
Body:     'Inter', sans-serif
Code:     'JetBrains Mono', monospace
```

### Font Sizes
```
xs:   12px
sm:   14px
base: 16px
lg:   18px
xl:   20px
2xl:  24px
3xl:  30px
4xl:  36px
```

### Font Weights
```
normal:   400
medium:   500
semibold: 600
bold:     700
black:    900
```

---

## 🎯 Usage Guidelines

### DO ✅
- Use design system components
- Use defined colors
- Use consistent spacing
- Use animations for interactions
- Use glass morphism for cards

### DON'T ❌
- Create random colors
- Use inline styles for colors
- Mix different button styles
- Skip animations
- Use solid backgrounds

---

## 📦 Tailwind Classes

### Glass Effect
```
glass      - Standard glass morphism
glass-sm   - Smaller glass effect
```

### Gradients
```
bg-gradient-primary  - Primary gradient
bg-gradient-danger   - Danger gradient
```

### Shadows
```
shadow-glow        - Primary glow
shadow-glow-danger - Danger glow
```

---

## 🔄 Migration Guide

### Old → New

**Buttons:**
```jsx
// ❌ Old
<button className="bg-blue-500 hover:bg-blue-600">
  Click
</button>

// ✅ New
<Button variant="primary">
  Click
</Button>
```

**Cards:**
```jsx
// ❌ Old
<div className="bg-white rounded-lg shadow p-6">
  Content
</div>

// ✅ New
<Card>
  Content
</Card>
```

**Inputs:**
```jsx
// ❌ Old
<input className="border rounded px-4 py-2" />

// ✅ New
<Input placeholder="Enter text" />
```

---

## 🎨 Examples

### Login Form
```jsx
<Card>
  <h2 className="text-2xl font-bold text-text-primary mb-6">
    Login
  </h2>
  <Input
    label="Email"
    type="email"
    placeholder="Enter your email"
  />
  <Input
    label="Password"
    type="password"
    placeholder="Enter your password"
  />
  <Button variant="primary" className="w-full">
    Sign In
  </Button>
</Card>
```

### Dashboard Card
```jsx
<Card>
  <div className="flex items-center gap-4">
    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
      <Icon className="w-6 h-6 text-primary" />
    </div>
    <div>
      <p className="text-text-secondary text-sm">Total Users</p>
      <p className="text-text-primary text-2xl font-bold">1,234</p>
    </div>
  </div>
</Card>
```

---

## 🚀 Quick Start

1. Import components:
```jsx
import { Button, Card, Input } from '@/components/ui';
```

2. Use Tailwind classes:
```jsx
<div className="bg-background text-text-primary">
  <Card>
    <h1 className="text-2xl font-bold">Title</h1>
    <Button variant="primary">Action</Button>
  </Card>
</div>
```

3. Add animations:
```jsx
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
>
  Content
</motion.div>
```

---

## ✅ Checklist

Before deploying:
- [ ] All buttons use Button component
- [ ] All cards use Card component
- [ ] All inputs use Input component
- [ ] Colors match design system
- [ ] Animations are smooth
- [ ] No random inline styles
- [ ] Consistent spacing
- [ ] Glass morphism applied

