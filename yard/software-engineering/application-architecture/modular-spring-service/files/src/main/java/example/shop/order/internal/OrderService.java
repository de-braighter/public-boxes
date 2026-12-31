package example.shop.order.internal;

import example.shop.catalog.ProductCatalog;
import example.shop.order.OrderPlaced;
import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
class OrderService {

    private final ProductCatalog productCatalog;
    private final ApplicationEventPublisher eventPublisher;

    OrderService(ProductCatalog productCatalog, ApplicationEventPublisher eventPublisher) {
        this.productCatalog = productCatalog;
        this.eventPublisher = eventPublisher;
    }

    OrderPlaced placeOrder(String sku, int quantity) {
        var product = productCatalog.findProduct(sku).orElseThrow(() -> new UnknownProductException(sku));
        var total = product.price().multiply(BigDecimal.valueOf(quantity));
        var orderPlaced = new OrderPlaced(UUID.randomUUID(), sku, total);
        eventPublisher.publishEvent(orderPlaced);
        return orderPlaced;
    }
}
