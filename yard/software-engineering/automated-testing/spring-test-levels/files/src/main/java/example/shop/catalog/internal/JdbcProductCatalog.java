package example.shop.catalog.internal;

import example.shop.catalog.Product;
import example.shop.catalog.ProductCatalog;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class JdbcProductCatalog implements ProductCatalog {

    private final JdbcClient jdbcClient;

    JdbcProductCatalog(JdbcClient jdbcClient) {
        this.jdbcClient = jdbcClient;
    }

    @Override
    public List<Product> listProducts() {
        return jdbcClient.sql("select sku, title, price from product order by title, sku").query(Product.class).list();
    }

    @Override
    public Optional<Product> findProduct(String sku) {
        return jdbcClient
                .sql("select sku, title, price from product where sku = :sku")
                .param("sku", sku)
                .query(Product.class)
                .optional();
    }
}
