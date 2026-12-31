package example.shop.order.internal;

import org.springframework.http.HttpStatus;
import org.springframework.web.ErrorResponseException;

/** Spring answers it as a problem document of RFC 9457. */
class UnknownProductException extends ErrorResponseException {

    UnknownProductException(String sku) {
        super(HttpStatus.UNPROCESSABLE_CONTENT);
        setTitle("Unknown product");
        setDetail("The catalog holds no product with the SKU \"" + sku + "\".");
    }
}
