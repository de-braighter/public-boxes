---
description: "What to do when the shop sends no measurements."
---

# The Service Is Silent

## How to Notice

The alert "Service is silent" fires: no measurement arrived for five minutes.

## First Steps

1. Open the page of the shop. If it answers, only the collector is broken. Restart the collector.
2. If it does not answer, look at the container: `docker compose --file deploy/compose.yaml ps`, then `logs app`.
3. Does it restart again and again? Go back to the previous image.

## Who Decides

The person on call goes back to the previous image without asking.
