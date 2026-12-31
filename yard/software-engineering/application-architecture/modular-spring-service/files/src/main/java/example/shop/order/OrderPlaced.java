package example.shop.order;

import java.math.BigDecimal;
import java.util.UUID;

/** Tells other modules that an order was placed. A listener lives in the module that reacts. */
public record OrderPlaced(UUID orderId, String sku, BigDecimal total) {}
