package example.shop.order.internal;

import example.shop.contract.OrderApi;
import example.shop.contract.PlaceOrderRequest;
import example.shop.contract.PlacedOrder;
import org.springframework.web.bind.annotation.RestController;

/** Paths, status codes and constraints come from the contract. */
@RestController
class OrderController implements OrderApi {

    private final OrderService orderService;

    OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    public PlacedOrder placeOrder(PlaceOrderRequest request) {
        var orderPlaced = orderService.placeOrder(request.getSku(), request.getQuantity());
        return new PlacedOrder(orderPlaced.orderId(), orderPlaced.sku(), orderPlaced.total());
    }
}
