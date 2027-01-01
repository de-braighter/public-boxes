---
id: concept-wcag-accessible-design-system
type: concept
status: active
version: "1.0.1"
releases:
  - version: "1.0.1"
    from_version: "1.0.0"
    policy: optional
    tier: no-op
scope: "{src,app,web,ui}/**"
summary: >-
  WCAG 2.2 AA accessibility contract and semantic CSS custom-property design
  token standard enforcing native HTML landmarks, keyboard focus, and contrast.
tags:
  - software-engineering
  - frontend-architecture
  - accessibility
  - wcag
  - design-tokens
category: frontend-architecture
when_to_use:
  - "Customer-facing and internal web applications, dashboards, and showrooms requiring WCAG 2.2 AA compliance and consistent theming"
  - "Design systems standardizing spacing, typography, semantic surface/status tokens, and keyboard navigation"
when_not_to_use:
  - "Headless backend services, CLI binaries, or stdio workers with no HTML/CSS user interface"
cost:
  complexity: 1
  setup_effort: 1
  operational_overhead: 1
  token_footprint: 1
constraints:
  allowed_stacks:
    - typescript-node
    - python
    - go
    - dotnet
    - rust
    - java
  allowed_packages: []
  min_team_size: 1
  requires:
    - concept-readable-code-and-naming
  conflicts_with: []
---

# WCAG 2.2 AA Accessible UI Semantics and CSS Design Tokens

This Product Box prevents inaccessible `<div onClick>` anti-patterns and hardcoded hex-color sprawl by requiring native HTML5 interactive elements, visible keyboard `:focus-visible` indicators, WCAG 2.2 AA contrast ratios (`>= 4.5:1` body text, `>= 3:1` UI controls), and semantic CSS custom-property design tokens. It bundles `files/design-tokens.starter.css` and complies with [Closed-World Yard Signage Rules](../../../../yardmaster/catalog-price-tag.md).

## Trade-Off Summary

| Pros | Cons |
| :--- | :--- |
| Native `<button>`, `<label>`, `<dialog>`, and landmark elements provide keyboard and screen-reader accessibility with zero JS polyfills | Requires upfront semantic token definitions (`--color-surface`, `--color-accent`) before styling components |
| Semantic CSS custom properties support dark/light theming and `@media (prefers-reduced-motion: reduce)` centrally | Custom composite widgets (tabs, comboboxes) require explicit ARIA state attributes and arrow-key handlers |

## Structural Datasheet

```mermaid
flowchart LR
  Tokens["Semantic CSS Design Tokens (:root Variables + Contrast >= 4.5:1)"] --> Markup["Native HTML5 Landmarks & Controls (main, nav, button, label)"]
  Markup --> Keyboard["Keyboard & Focus Ring (:focus-visible + Escape/Tab Order)"]
  Keyboard --> Motion["Reduced-Motion & Print Adaptation (@media Queries)"]
```

## Mandatory Agent Rules

1. **Use Native HTML5 Interactive Elements Over Generic `<div>`/`<span>`:** Clickable actions MUST use `<button type="button">` (or `<a href="...">` for navigation), form inputs MUST bind an explicit `<label for="...">` (or `aria-label`), and page layouts MUST declare semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
2. **Preserve Visible `:focus-visible` Keyboard Rings and Logical Tab Order:** Stylesheets MUST NOT write `outline: none` without providing a high-contrast `:focus-visible` replacement ring (`>= 3:1` contrast), and templates MUST NOT set positive `tabindex` values (`tabindex > 0`).
3. **Meet WCAG 2.2 AA Contrast and Non-Color Status Signaling:** Interfaces MUST maintain `>= 4.5:1` contrast for normal text (`>= 3:1` for large text and active UI borders) and pair color status badges with explicit text labels or icons so color-blind users never rely on hue alone.
4. **Consume Semantic CSS Custom Properties and Honor `prefers-reduced-motion`:** Component rules SHOULD reference semantic design tokens (`var(--surface-primary)`, `var(--space-4)`) rather than scattered magic hex literals, and MUST disable non-essential animations inside `@media (prefers-reduced-motion: reduce)`.

## DO and DON'T Examples

### DO: Native `<button type="button">`, Tokenized Styles, and `:focus-visible` Ring

```html
<button type="button" class="primary-action">Save Assortment</button>
```

### DON'T: Keyboard-Inaccessible `<div onclick>` With `outline: none`

```html
<!-- Prohibited: unreachable via Tab/Enter/Space and invisible to screen readers -->
<div class="btn" style="outline: none" onclick="save()">Save</div>
```
