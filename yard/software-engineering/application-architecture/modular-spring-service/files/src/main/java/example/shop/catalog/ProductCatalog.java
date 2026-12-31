package example.shop.catalog;

import java.util.List;
import java.util.Optional;

/** The public interface of the module "catalog". Other modules know nothing else of it. */
public interface ProductCatalog {

    List<Product> listProducts();

    Optional<Product> findProduct(String sku);
}
