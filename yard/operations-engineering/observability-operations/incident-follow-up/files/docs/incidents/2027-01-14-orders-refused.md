---
description: "For 40 minutes nobody could order, because the connections to the database were used up."
issue: SHOP-204
status: open
started: 2027-01-14T09:12+01:00
ended: 2027-01-14T09:52+01:00
runbook: docs/runbook/service-errors.md
---

# SHOP-204: Orders Refused

## What Happened

- 09:12 The alert "Requests fail" fired. A quarter of all requests ended in an error.
- 09:20 The overview showed all connections to the database in use.
- 09:52 The previous image ran again, and orders went through.

## Effect

About 60 people saw an error when they ordered. No order was lost or doubled.

## Cause

The release of that morning called the payment service inside a transaction. Each slow answer held a connection.

## What Changes

- The payment is called before the transaction starts, and a test holds its answer back.
- The runbook names the chart of the connections as the second step.
