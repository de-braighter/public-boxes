package example.shop.order.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import example.shop.catalog.Product;
import example.shop.catalog.ProductCatalog;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/** Tests the rule alone, without Spring, in milliseconds. */
class OrderServiceTest {

    private static final Product LOOM = new Product("LOOM-1", "Table loom", new BigDecimal("249.00"));

    private final List<Object> publishedEvents = new ArrayList<>();
    private final OrderService orderService = new OrderService(new CatalogOfOneLoom(), publishedEvents::add);

    @ParameterizedTest
    @CsvSource({"1, 249.00", "3, 747.00"})
    void theTotalIsThePriceOfAllPieces(int quantity, BigDecimal total) {
        assertThat(orderService.placeOrder("LOOM-1", quantity).total()).isEqualByComparingTo(total);
    }

    @Test
    void anUnknownProductPlacesNoOrder() {
        assertThatExceptionOfType(UnknownProductException.class).isThrownBy(() -> orderService.placeOrder("NONE", 1));
        assertThat(publishedEvents).isEmpty();
    }

    /** A small class of our own shows what the rule needs from the other module. */
    private static final class CatalogOfOneLoom implements ProductCatalog {

        @Override
        public List<Product> listProducts() {
            return List.of(LOOM);
        }

        @Override
        public Optional<Product> findProduct(String sku) {
            return Optional.of(LOOM).filter(product -> product.sku().equals(sku));
        }
    }
}
