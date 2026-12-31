---
id: brochure-contract-code-generation
type: brochure
status: active
item_id: concept-contract-code-generation
tagline: "One contract, two builds, no surprise in the browser."
headline: "Let Spring and Angular read the same contract."
summary: "Human product brochure for concept-contract-code-generation: Spring interfaces and Angular types from one OpenAPI file."
target_audience:
  - "Fullstack Teams With Spring and Angular"
  - "Tech Leads"
  - "API Designers"
highlights:
  - "A renamed field fails the build, with file and line"
  - "Controllers keep the logic, the contract keeps the rest"
  - "The page checks what the server sends, without code by hand"
tags:
  - brochure
  - software-engineering
  - api-design
  - spring-boot
  - angular
---

# Contract to Code for Spring and Angular — Product Showcase

## Executive Pitch

Frontend and backend often agree on an interface and then write it down twice. The two copies drift, and a customer finds the difference. This box keeps one file. Maven and npm read it before every build and write the code that people used to copy.

## Before and After

| Dimension | Without This Product Box | With This Product Box |
| :--- | :--- | :--- |
| **A Renamed Field** | An empty column in the browser | Two failed builds that name the line |
| **Rules for Input** | Written in the contract and again in Java | Written once, in the contract |
| **Answers of the Server** | Believed | Checked where they enter the page |

## What Is Inside the Box

- **Rules for agents (`datasheet.md`):** the order of work and what must never be written twice.
- **Starter (`files/`):** a contract, the Maven plugin with two controllers, and the Angular side with its configuration.
- **Guide (`adoption/generate-from-contract.md`):** four steps, also for a service that exists.

## Adoption Impact

- **Fits both starters:** the files drop into the Spring box and the Angular box.
- **Path by path:** a service that exists can move one tag of the contract at a time.
