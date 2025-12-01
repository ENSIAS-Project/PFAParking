plugins {
    id("com.diffplug.spotless") version "6.25.0"
}

tasks.register("StackRun") {
    group = "application"
    description = "Build the Angular project and run the Spring Boot application"
    dependsOn("Angular:Ngbuild", "Spring:bootRun")
}

