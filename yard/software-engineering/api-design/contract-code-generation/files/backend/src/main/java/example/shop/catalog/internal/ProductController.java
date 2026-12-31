package example.shop.catalog.internal;

import example.shop.catalog.ProductCatalog;
import example.shop.contract.CatalogApi;
import example.shop.contract.Product;
import java.util.List;
import org.springframework.web.bind.annotation.RestController;

/** Paths, status codes and constraints come from the contract. */
@RestController
class ProductController implements CatalogApi {

    private final ProductCatalog productCatalog;

    ProductController(ProductCatalog productCatalog) {
        this.productCatalog = productCatalog;
    }

    @Override
    public List<Product> listProducts() {
        return productCatalog.listProducts().stream().map(ProductController::toContract).toList();
    }

    private static Product toContract(example.shop.catalog.Product product) {
        return new Product(product.sku(), product.title(), product.price());
    }
}
