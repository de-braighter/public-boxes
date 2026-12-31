---
description: "What to do when requests to the shop fail."
---

# Requests Fail

## How to Notice

The alert "Requests fail" fires: over five minutes, more than 5 percent of the requests ended in an error of the service.

## First Steps

1. Open the overview and look which chart rises together with the errors.
2. Was there a release within the last hour? Go back to the image before it, and look for the cause afterwards.
3. Are all connections to the database in use? Open the slowest trace. Something waits while it holds a connection.
4. Is it none of these? Open an error in the log and follow the key of its trace.

## Who Decides

The person on call goes back to the previous image without asking. Data in production is changed only with a second person.
