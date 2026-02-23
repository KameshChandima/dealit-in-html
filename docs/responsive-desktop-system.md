# Responsive Desktop Design System (1024px to 2560px+)

## Breakpoints
Configured in `tailwind.config.ts`:

- `xs`: 320px
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px
- `3xl`: 1920px
- `4xl`: 2560px

## Updated Modal Pattern
Use this for desktop-safe modal shells:

```tsx
<div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 lg:p-6 xl:p-8">
  <div className="w-[95vw] max-w-sm lg:max-w-lg xl:max-w-2xl 2xl:max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl">
    {/* content */}
  </div>
</div>
```

## Auth Popup Components Updated
Applied in:

- `src/components/landing/LoginPopup.tsx`
- `src/components/landing/QuickRegisterPopup.tsx`
- `src/components/landing/SignupPopup.tsx`
- `src/components/landing/LandingMain.tsx`

What changed:

- Outside click/touch dismiss support
- Responsive modal max-width per popup type
- Reduced spacing and control sizes for `1024px-1279px`
- Slightly expanded spacing for `1920px+`

## Responsive Utilities Added
Defined in `src/app/globals.css`:

- `.responsive-container`
- `.responsive-modal-shell`
- `.responsive-form-grid`
- `.responsive-table-wrap`
- `.responsive-table`
- `.responsive-grid`
- `.hide-at-lg`
- `.show-until-lg`

## Form Example
```tsx
<form className="space-y-3 lg:space-y-4">
  <div className="responsive-form-grid">
    <input className="w-full rounded-lg border px-3 py-2 text-sm lg:text-base" />
    <input className="w-full rounded-lg border px-3 py-2 text-sm lg:text-base" />
  </div>
  <button className="w-full rounded-lg px-4 py-2 text-sm lg:text-base">Submit</button>
</form>
```

## Table Example
```tsx
<div className="responsive-table-wrap">
  <table className="responsive-table">
    <thead>
      <tr>
        <th className="px-2 py-2 lg:px-4 lg:py-3">Lot</th>
        <th className="hidden lg:table-cell px-2 py-2 lg:px-4 lg:py-3">Bidder</th>
        <th className="hidden xl:table-cell px-2 py-2 lg:px-4 lg:py-3">Created</th>
        <th className="px-2 py-2 lg:px-4 lg:py-3">Actions</th>
      </tr>
    </thead>
  </table>
</div>
```

## Navigation Example
```tsx
<nav className="flex flex-wrap items-center gap-2 lg:gap-4 p-3 lg:p-4">
  <h1 className="text-base lg:text-lg xl:text-xl font-bold">Dealit</h1>
  <div className="ml-auto hidden lg:flex items-center gap-4 text-xs lg:text-sm">
    <a href="#">Home</a>
    <a href="#">Auctions</a>
    <a href="#">Categories</a>
  </div>
</nav>
```

## Grid Example
```tsx
<div className="responsive-grid">
  {items.map((item) => (
    <article key={item.id} className="rounded-xl border p-3 lg:p-4">
      <h3 className="text-sm lg:text-base font-semibold">{item.title}</h3>
      <p className="text-xs lg:text-sm text-slate-500">{item.description}</p>
    </article>
  ))}
</div>
```

## Testing Guide
Test at widths:

1. 1024px (small laptop)
2. 1280px (standard laptop)
3. 1366px (common laptop)
4. 1536px (`2xl`)
5. 1920px (`3xl`)
6. 2560px (`4xl`)

Check:

- No horizontal overflow
- Modal content remains readable and scrollable
- Buttons/inputs do not clip
- Forms and grids keep balanced spacing
- Navigation and table columns do not collapse awkwardly

## Best Practices

- Start desktop tuning at `lg` (1024px), not only `xl`
- Use `max-w` + viewport padding for modal safety
- Reduce spacing first on small laptops before reducing typography
- Add `3xl` and `4xl` caps to avoid stretched content on ultra-wide screens
