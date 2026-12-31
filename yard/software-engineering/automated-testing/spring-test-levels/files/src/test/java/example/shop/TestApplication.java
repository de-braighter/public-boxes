package example.shop;

import org.springframework.boot.SpringApplication;

/** Starts the application with a throwaway database, for work on this computer: mvn spring-boot:test-run */
class TestApplication {

    public static void main(String[] arguments) {
        SpringApplication.from(ShopApplication::main).with(TestDatabase.class).run(arguments);
    }
}
