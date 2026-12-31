# Packs what the pipeline has built and tested. Build first: npm run build in frontend/, mvnw package in backend/.
FROM eclipse-temurin:21-jre-alpine@sha256:5d7689f47d670aca766b9503a70bccc2d73b4eb9221ae8f714ae958313c4ce70 AS runtime

FROM runtime AS layers
WORKDIR /build
COPY backend/target/*.jar shop.jar
RUN java -Djarmode=tools -jar shop.jar extract --layers --destination layers

FROM runtime
WORKDIR /opt/shop
RUN adduser --system --no-create-home shop
# What changes rarely comes first, so a release sends only what is new.
COPY --from=layers /build/layers/dependencies/ ./
COPY --from=layers /build/layers/spring-boot-loader/ ./
COPY --from=layers /build/layers/snapshot-dependencies/ ./
COPY --from=layers /build/layers/application/ ./
COPY frontend/dist/shop-frontend/browser/ ./page/
USER shop
ENV LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs
EXPOSE 8080 8081
HEALTHCHECK --interval=5s --timeout=3s --start-period=60s --retries=3 \
  CMD ["wget", "--quiet", "--spider", "http://127.0.0.1:8081/actuator/health/readiness"]
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "shop.jar"]
