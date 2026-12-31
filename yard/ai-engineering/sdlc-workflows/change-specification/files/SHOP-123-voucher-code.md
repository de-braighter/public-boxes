---
description: "Customers enter a voucher code in the cart and see the lowered total."
issue: SHOP-123
status: draft
---

# SHOP-123: Voucher Code in the Cart

## Goal

A customer with a voucher sees the lowered total before paying, so fewer orders are cancelled in the last step.

**Out of scope:** creating vouchers, and more than one voucher per order.

## Acceptance Criteria

### AC-1: A valid voucher lowers the total

- **Given** a cart of CHF 100 and a voucher of 10 percent
- **When** the customer enters its code
- **Then** the total shows CHF 90 and the voucher is named

### AC-2: An expired voucher changes nothing

- **Given** a cart of CHF 100 and a voucher that ended yesterday
- **When** the customer enters its code
- **Then** the total stays CHF 100 and a message says that the voucher has ended

## Open Questions

- Does a voucher also lower the cost of shipping?
