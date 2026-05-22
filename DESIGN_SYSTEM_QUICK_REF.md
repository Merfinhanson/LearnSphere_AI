# Design System Quick Reference

## 🎨 Colors

```jsx
// Tailwind classes
bg-primary      // #6366F1
bg-secondary    // #8B5CF6
bg-accent       // #06B6D4
bg-background   // #0F172A
bg-danger       // #EF4444

text-text-primary    // #E5E7EB
text-text-secondary  // #9CA3AF
```

## 🧩 Components

### Button
```jsx
import { Button } from '@/components/ui';

<Button variant="primary">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="danger">Delete</Button>
```

### Card
```jsx
import { Card } from '@/components/ui';

<Card>
  Content here
</Card>
```

### Input
```jsx
import { Input } from '@/components/ui';

<Input 
  label="Email" 
  type="email" 
  placeholder="Enter email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

## 🎬 Animations

```jsx
import { motion } from 'framer-motion';

// Page fade-in
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
>

// Button hover
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.97 }}
>

// Card lift
<motion.div
  whileHover={{ y: -5 }}
>
```

## 🎨 Gradients

```jsx
// Primary gradient
className="bg-gradient-primary"

// Danger gradient
className="bg-gradient-danger"
```

## 📐 Spacing

```jsx
p-4   // padding: 16px
p-6   // padding: 24px
p-8   // padding: 32px

m-4   // margin: 16px
m-6   // margin: 24px
m-8   // margin: 32px

gap-2 // gap: 8px
gap-4 // gap: 16px
gap-6 // gap: 24px
```

## 🔤 Typography

```jsx
text-xs    // 12px
text-sm    // 14px
text-base  // 16px
text-lg    // 18px
text-xl    // 20px
text-2xl   // 24px
text-3xl   // 30px

font-normal   // 400
font-medium   // 500
font-semibold // 600
font-bold     // 700
```

## 🎯 Quick Examples

### Login Form
```jsx
<Card>
  <Input label="Email" type="email" />
  <Input label="Password" type="password" />
  <Button variant="primary" className="w-full">
    Sign In
  </Button>
</Card>
```

### Dashboard Card
```jsx
<Card>
  <p className="text-text-secondary text-sm">Total Users</p>
  <p className="text-text-primary text-2xl font-bold">1,234</p>
</Card>
```

### Action Buttons
```jsx
<div className="flex gap-4">
  <Button variant="primary">Save</Button>
  <Button variant="secondary">Cancel</Button>
  <Button variant="danger">Delete</Button>
</div>
```

## ✅ Checklist

- [ ] Import components from `@/components/ui`
- [ ] Use `Button` instead of `<button>`
- [ ] Use `Card` instead of `<div className="bg-white...">`
- [ ] Use `Input` instead of `<input>`
- [ ] Use Tailwind color classes
- [ ] Add animations with framer-motion
- [ ] Use consistent spacing

