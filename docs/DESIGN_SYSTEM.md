# EduSwap Design System

## Overview
EduSwap uses a premium **Glassmorphism** design aesthetic with a **Bento Grid** layout system. The design is inspired by high-end restaurant and hospitality branding, creating an approachable yet sophisticated experience.

## Design Philosophy
- **Glassmorphism**: Frosted glass effects with subtle transparency and backdrop blur
- **Bento Grid**: Flexible grid system for organizing content in varied sizes
- **Premium Feel**: High-quality visuals, smooth animations, and refined interactions
- **Accessibility First**: WCAG AA compliance with proper contrast ratios and keyboard navigation

## Color Palette

### Primary Colors
```css
Sage (#9CAF88)      - Hero panels, cards, section backgrounds
Off-White (#F7F5EF) - Page background, light surfaces
Tomato Red (#E8412C) - Primary CTAs, accents, underline flourish
Ink (#1F2A1C)       - Body text, headings
```

### Color Usage
- **Sage**: Use for hero cards, success states, verified badges, and mentor-related elements
- **Off-White**: Default page background, creates warmth and reduces eye strain
- **Tomato Red**: Primary action buttons, important highlights, attention-grabbing elements
- **Ink**: All text content for maximum readability

### Semantic Colors
```css
Success: Green (#10B981)
Warning: Amber (#F59E0B)
Danger: Red (#EF4444)
Neutral: Ink variations
```

## Typography

### Fonts
- **Display**: Fraunces (Serif) - Headlines and large text
- **Body**: Inter (Sans-serif) - UI text and paragraphs

### Type Scale
```css
Display Large:  72px / 4.5rem - Hero headlines
Display Medium: 56px / 3.5rem - Section headlines
Display Small:  40px / 2.5rem - Card headlines
Headline Large: 32px / 2rem   - Subsection titles
Headline Medium: 24px / 1.5rem - Card titles
Body Large:     18px / 1.125rem - Lead paragraphs
Body:           16px / 1rem     - Default text
Label Small:    12px / 0.75rem  - Micro labels (uppercase + tracking)
```

### Typography Features
- Italic words with red underline accent for emphasis
- Uppercase tracking for micro labels
- Smooth font rendering with `-webkit-font-smoothing`

## Components

### Glass Cards
```tsx
<Card variant="glass">       {/* Light glass effect */}
<Card variant="glass-strong"> {/* Stronger glass effect */}
<Card variant="hero">        {/* Large sage background card */}
<Card variant="float">       {/* Floating white panel */}
<Card variant="skill">       {/* Skill/food-style card with hover */}
<Card variant="mentor">      {/* Mentor card */}
```

### Buttons
```tsx
<Button variant="primary">  {/* Tomato gradient, main action */}
<Button variant="ghost">    {/* Outlined, secondary action */}
<Button variant="sage">     {/* Sage solid, mentor actions */}
<Button variant="glass">    {/* Glass effect button */}
```

**Sizes**: `sm`, `md` (default), `lg`

### Badges
```tsx
<Badge variant="primary">   {/* Tomato, urgent/featured */}
<Badge variant="sage">      {/* Sage, skill/topic tags */}
<Badge variant="verified">  {/* Verification badge with icon */}
<MostRequestedBadge />      {/* Pre-styled popular badge */}
<VerifiedBadge />           {/* Pre-styled verification badge */}
```

### Inputs
```tsx
<Input variant="default" /> {/* Standard input */}
<Input variant="glass" />   {/* Glass morphism input */}
<Textarea variant="default" />
```

### Avatar
```tsx
<Avatar 
  src="url" 
  name="User Name" 
  size="md" 
  verified={true} 
/>
<AvatarGroup max={5}>
  {/* Multiple avatars */}
</AvatarGroup>
```

## Layout System

### Bento Grid
```tsx
<BentoGrid featured>        {/* 12-column featured grid */}
  <BentoItem size="large">  {/* 8 columns */}
  <BentoItem size="medium"> {/* 6 columns */}
  <BentoItem size="small">  {/* 4 columns */}
</BentoGrid>

<BentoGrid>                 {/* Auto-fit grid */}
  {/* Responsive cards */}
</BentoGrid>
```

### Container
```tsx
<div className="container-custom">
  {/* Max-width container with responsive padding */}
</div>
```

### Section Spacing
```tsx
<section className="section-spacing">
  {/* Consistent vertical rhythm: py-16 md:py-24 lg:py-32 */}
</section>
```

## Effects & Animations

### Glassmorphism
```css
backdrop-blur-xl            /* 24px blur */
backdrop-blur-md            /* 16px blur */
backdrop-blur-sm            /* 8px blur */
bg-white/60                 /* 60% opacity */
border-white/40             /* Subtle border */
```

### Shadows
```css
shadow-glass                /* Subtle glass shadow */
shadow-glass-lg             /* Larger glass shadow */
shadow-float                /* Floating element shadow */
shadow-glow                 /* Tomato glow effect */
```

### Animations
```css
animate-fade-up             /* Fade in from bottom */
animate-fade-in             /* Simple fade in */
animate-slide-in            /* Slide in from left */
animate-float               /* Subtle floating motion */
```

### Hover States
- **Cards**: Lift on hover with `hover:-translate-y-1`
- **Buttons**: Scale on hover `hover:scale-105`, scale down on active `active:scale-95`
- **Links**: Subtle color transition

## Accessibility

### Focus States
- All interactive elements have visible focus rings
- Focus ring: `outline-2 outline-offset-2 outline-tomato`

### Color Contrast
- All text meets WCAG AA standards
- Body text: Ink on Off-White (contrast ratio > 7:1)
- White text on Sage/Tomato: Tested and compliant

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Proper tab order maintained
- Skip links for screen readers

## Responsive Design

### Breakpoints
```css
sm:  640px   /* Small tablets */
md:  768px   /* Tablets */
lg:  1024px  /* Desktop */
xl:  1280px  /* Large desktop */
2xl: 1536px  /* Extra large */
```

### Mobile-First Approach
- Base styles target mobile
- Use responsive modifiers: `md:`, `lg:`, etc.
- Bento Grid collapses to single column on mobile

## Image Treatment

### Duotone Overlay
```tsx
<div className="img-duotone-sage">
  <img src="photo.jpg" alt="" />
</div>
```

Creates a sage color overlay with multiply blend mode for cohesive brand imagery.

### Aspect Ratios
- Profile images: 1:1 square
- Hero images: 16:9 landscape
- Card images: 4:3 or 16:9

## Micro-Interactions

### Loading States
```tsx
<Button isLoading>Loading...</Button>
```

### Disabled States
- Reduced opacity (50%)
- No pointer cursor
- No hover effects

### Success/Error States
- Toast notifications with glassmorphism
- Inline validation messages
- Color-coded feedback

## Best Practices

### DO
✅ Use semantic HTML elements
✅ Maintain consistent spacing with Tailwind's spacing scale
✅ Use the component library for consistency
✅ Add loading and error states
✅ Test with keyboard navigation
✅ Verify color contrast

### DON'T
❌ Don't use pure black (#000) or pure white (#FFF) for text
❌ Don't mix design styles (stick to glassmorphism)
❌ Don't ignore mobile responsiveness
❌ Don't skip accessibility attributes
❌ Don't create one-off components without consulting the design system

## Examples

### Premium Landing Section
```tsx
<section className="section-spacing container-custom">
  <div className="text-center mb-16 animate-fade-up">
    <Badge variant="primary" size="md" className="mb-4">
      Featured
    </Badge>
    <h2 className="text-display-sm mb-4">
      Learn from the <span className="text-accent-underline">best</span>
    </h2>
    <p className="text-body-lg text-ink/70 max-w-2xl mx-auto">
      Connect with verified mentors
    </p>
  </div>
  
  <BentoGrid featured>
    <BentoItem size="large">
      <BentoCard variant="skill" hoverable>
        {/* Content */}
      </BentoCard>
    </BentoItem>
  </BentoGrid>
</section>
```

### Floating Panel (Available Now)
```tsx
<Card variant="float" className="p-8">
  <div className="flex items-center justify-between mb-6">
    <div>
      <h3 className="text-headline-md mb-1">Available mentors</h3>
      <p className="text-sm text-ink/60">Online right now</p>
    </div>
    <Button variant="glass" size="sm">View all →</Button>
  </div>
  {/* Mentor grid */}
</Card>
```

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Fraunces Font](https://fonts.google.com/specimen/Fraunces)
- [Inter Font](https://fonts.google.com/specimen/Inter)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
