---
description: "Starts a modular Spring Boot service from the starter, or brings module boundaries into a service that exists."
---

# Starting or Migrating a Modular Spring Service

## A New Service

1. Copy `files/` to the folder of the service, such as `backend/`. Rename the package `example.shop`, `ShopApplication` and the names in `pom.xml` and `application.yaml`.
2. Add the Maven wrapper with `mvn wrapper:wrapper`, then run `./mvnw --batch-mode verify`. All tests of the starter pass before you change anything.
3. Replace the sample modules `catalog` and `order` by the first modules of your domain, one at a time. Keep `ModuleBoundaryTest`.
4. Start it with `./mvnw spring-boot:run`. `GET /api/products` answers on port 8080.

## A Service That Exists

1. Add the BOM and the two starters of Spring Modulith from `files/pom.xml`, and copy `ModuleBoundaryTest`. Choose the Spring Modulith version that fits your Spring Boot version.
2. Print the problems instead of failing on them: `modules.detectViolations().getMessages().forEach(System.out::println)`.
3. Sort by domain, not by layer: move the classes of one business area from `controller`, `service` and `repository` into one package below the application class. Begin with the area that the fewest others use.
4. Move everything that no other module needs into `internal`. Replace a call back into a calling module by an event.
5. Call `verify()` as soon as the list is empty. From then on the build keeps it so.
