package example.shop.catalog.internal;

import example.shop.catalog.Product;
import example.shop.catalog.ProductCatalog;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

/** Stands in for a repository until the module has a database. */
@Service
class InMemoryProductCatalog implements ProductCatalog {

    private static final Product LOOM = new Product("LOOM-1", "Table loom", new BigDecimal("249.00"));

    private final Map<String, Product> productsBySku = Map.of(LOOM.sku(), LOOM);

    @Override
    public List<Product> listProducts() {
        return List.copyOf(productsBySku.values());
    }

    @Override
    public Optional<Product> findProduct(String sku) {
        return Optional.ofNullable(productsBySku.get(sku));
    }
}
