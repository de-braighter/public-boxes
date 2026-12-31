package example.shop.catalog;

import java.math.BigDecimal;

public record Product(String sku, String title, BigDecimal price) {}
