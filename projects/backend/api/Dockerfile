FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /build
COPY pom.xml .
COPY modules/pom.xml modules/pom.xml
COPY api/pom.xml api/pom.xml
COPY worker/pom.xml worker/pom.xml
RUN mvn -q -B dependency:go-offline -DskipTests || true
COPY modules/src modules/src
COPY api/src api/src
COPY worker/src worker/src
RUN mvn -q -B package -DskipTests -pl api -am

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /build/api/target/koinonia-api-0.1.0-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
