FROM maven:3.9.11-eclipse-temurin-25-alpine AS build
WORKDIR /build
COPY pom.xml .
COPY modules/pom.xml modules/pom.xml
COPY api/pom.xml api/pom.xml
COPY worker/pom.xml worker/pom.xml
RUN mvn -q -B dependency:go-offline -DskipTests
COPY modules/src modules/src
COPY api/src api/src
COPY worker/src worker/src
RUN mvn -q -B package -DskipTests -pl api -am

FROM eclipse-temurin:25.0.5.1_2-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /build/api/target/koinonia-api-0.1.0-SNAPSHOT.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
