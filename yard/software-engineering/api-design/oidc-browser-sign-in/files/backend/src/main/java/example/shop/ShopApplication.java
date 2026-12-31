package example.shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.modulith.Modulithic;

/** Every direct subpackage of this package is one application module. The tests of each module load "identity" too. */
@SpringBootApplication
@Modulithic(sharedModules = "identity")
public class ShopApplication {

    public static void main(String[] arguments) {
        SpringApplication.run(ShopApplication.class, arguments);
    }
}
