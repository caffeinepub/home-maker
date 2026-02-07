import Text "mo:core/Text";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type ProductCategory = {
    #groceries;
    #vegetables;
    #dairy;
    #snacks;
    #beverages;
    #cleaning;
  };

  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
    category : ProductCategory;
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type OrderStatus = {
    #placed;
    #processing;
    #outForDelivery;
    #completed;
    #cancelled;
  };

  // Order types

  public type Order = {
    id : Nat;
    userId : Principal;
    items : [CartItem];
    totalAmount : Nat;
    status : OrderStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  module OrderCompare {
    public func compare(a : Order, b : Order) : Order.Order {
      Nat.compare(b.id, a.id);
    };
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
  };

  // Product list
  let products = Map.empty<Nat, Product>();

  // User profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  func initializeProducts() {
    // Add initial products for each category
    let initialProducts = [
      {
        id = 1;
        name = "Premium Basmati Rice";
        description = "Aromatic basmati rice, 5kg bag";
        price = 1200;
        imageUrl = "/images/basmati_rice.jpg";
        category = #groceries;
      },
      {
        id = 2;
        name = "Organic Wheat Flour";
        description = "Whole wheat flour, 2kg pack";
        price = 350;
        imageUrl = "/images/wheat_flour.jpg";
        category = #groceries;
      },
      {
        id = 3;
        name = "Red Delicious Apples";
        description = "Fresh apples, 1kg";
        price = 200;
        imageUrl = "/images/apples.jpg";
        category = #vegetables;
      },
      {
        id = 4;
        name = "Broccoli";
        description = "Organic broccoli, 500g";
        price = 180;
        imageUrl = "/images/broccoli.jpg";
        category = #vegetables;
      },
      {
        id = 5;
        name = "Whole Milk";
        description = "1 litre of pure whole milk";
        price = 60;
        imageUrl = "/images/whole_milk.jpg";
        category = #dairy;
      },
      {
        id = 6;
        name = "Cheddar Cheese";
        description = "Sliced cheddar cheese, 200g";
        price = 250;
        imageUrl = "/images/cheddar_cheese.jpg";
        category = #dairy;
      },
      {
        id = 7;
        name = "Potato Chips";
        description = "Salted potato chips, 150g pack";
        price = 90;
        imageUrl = "/images/potato_chips.jpg";
        category = #snacks;
      },
      {
        id = 8;
        name = "Chocolate Bar";
        description = "Milk chocolate, 100g";
        price = 75;
        imageUrl = "/images/chocolate_bar.jpg";
        category = #snacks;
      },
      {
        id = 9;
        name = "Bottled Water";
        description = "1 litre purified water";
        price = 30;
        imageUrl = "/images/bottled_water.jpg";
        category = #beverages;
      },
      {
        id = 10;
        name = "Orange Juice";
        description = "100% pure orange juice, 1 litre";
        price = 150;
        imageUrl = "/images/orange_juice.jpg";
        category = #beverages;
      },
      {
        id = 11;
        name = "Liquid Dish Soap";
        description = "500ml lemon scented dish soap";
        price = 120;
        imageUrl = "/images/dish_soap.jpg";
        category = #cleaning;
      },
      {
        id = 12;
        name = "Laundry Detergent";
        description = "3kg concentrated laundry detergent";
        price = 650;
        imageUrl = "/images/laundry_detergent.jpg";
        category = #cleaning;
      },
      // More products
      {
        id = 13;
        name = "Brown Rice";
        description = "High-fiber brown rice, 2kg";
        price = 500;
        imageUrl = "/images/brown_rice.jpg";
        category = #groceries;
      },
      {
        id = 14;
        name = "Carrots";
        description = "Organic carrots, 1kg";
        price = 100;
        imageUrl = "/images/carrots.jpg";
        category = #vegetables;
      },
      {
        id = 15;
        name = "Rice Cakes";
        description = "Low-calorie rice cakes, 100g";
        price = 40;
        imageUrl = "/images/rice_cakes.jpg";
        category = #snacks;
      },
      {
        id = 16;
        name = "Grape Juice";
        description = "100% pure grape juice, 500ml";
        price = 90;
        imageUrl = "/images/grape_juice.jpg";
        category = #beverages;
      },
      {
        id = 17;
        name = "Power Clean Toilet Cleaner";
        description = "750ml strong toilet cleaning solution";
        price = 150;
        imageUrl = "/images/toilet_cleaner.jpg";
        category = #cleaning;
      },
      {
        id = 18;
        name = "Fresh Chicken Breast";
        description = "Boneless chicken breast, 1kg";
        price = 400;
        imageUrl = "/images/chicken_breast.jpg";
        category = #groceries;
      },
      {
        id = 19;
        name = "Mango Yogurt";
        description = "Creamy mango flavored yogurt, 250g cup";
        price = 60;
        imageUrl = "/images/mango_yogurt.jpg";
        category = #dairy;
      },
      {
        id = 20;
        name = "Sanitizing Wipes";
        description = "Pack of 30 multi-surface sanitizing wipes";
        price = 75;
        imageUrl = "/images/sanitizing_wipes.jpg";
        category = #cleaning;
      },
    ];

    for (product in initialProducts.values()) {
      products.add(product.id, product);
    };
  };

  initializeProducts();

  // Carts (persistent)
  let carts = Map.empty<Principal, List.List<CartItem>>();

  // Orders (persistent)
  let orders = Map.empty<Nat, Order>();

  // Next order ID counter
  var nextOrderId = 1;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product catalog (accessible to everyone including guests)
  public query ({ caller }) func getProductCatalog() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getProductsByCategory(category : ProductCategory) : async [Product] {
    products.values().toArray().filter(
      func(product) { product.category == category }
    );
  };

  public query ({ caller }) func getProductById(id : Nat) : async Product {
    switch (products.get(id)) {
      case (?product) { product };
      case (null) { Runtime.trap("Product not found") };
    };
  };

  // Cart (requires user authentication)
  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add items to cart");
    };

    if (quantity == 0) { Runtime.trap("Quantity cannot be zero") };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?_) {
        let cart = switch (carts.get(caller)) {
          case (?existing) { existing };
          case (null) { List.empty<CartItem>() };
        };

        let newCart = List.empty<CartItem>();
        var found = false;

        for (item in cart.values()) {
          if (item.productId == productId) {
            found := true;
            newCart.add({
              productId;
              quantity = item.quantity + quantity;
            });
          } else {
            newCart.add(item);
          };
        };

        if (not found) {
          newCart.add({ productId; quantity });
        };

        carts.add(caller, newCart);
      };
    };
  };

  public shared ({ caller }) func removeFromCart(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove items from cart");
    };

    switch (carts.get(caller)) {
      case (?cart) {
        let filtered = List.empty<CartItem>();
        for (item in cart.values()) {
          if (item.productId != productId) { filtered.add(item) };
        };
        carts.add(caller, filtered);
      };
      case (null) { Runtime.trap("Cart is already empty") };
    };
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };

    switch (carts.get(caller)) {
      case (?cart) { cart.toArray() };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };

    carts.remove(caller);
  };

  // Order processing (requires user authentication)
  public shared ({ caller }) func placeOrder() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let cart = switch (carts.get(caller)) {
      case (?cartItems) {
        if (cartItems.isEmpty()) { Runtime.trap("Cart is empty") };
        cartItems;
      };
      case (null) { Runtime.trap("Cart not found") };
    };

    var totalAmount = 0;
    for (item in cart.values()) {
      switch (products.get(item.productId)) {
        case (?product) {
          totalAmount += product.price * item.quantity;
        };
        case (null) { Runtime.trap("Product does not exist") };
      };
    };

    let orderId = nextOrderId;
    nextOrderId += 1;

    let currentTime = Time.now();

    let order = {
      id = orderId;
      userId = caller;
      items = cart.reverse().toArray();
      totalAmount;
      status = #placed;
      createdAt = currentTime;
      updatedAt = currentTime;
    };

    orders.add(orderId, order);
    carts.remove(caller);

    orderId;
  };

  // Order status updates (admin only)
  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (?order) {
        let updatedOrder : Order = {
          order with
          status;
          updatedAt = Time.now();
        };
        orders.add(orderId, updatedOrder);
      };
      case (null) { Runtime.trap("Order not found") };
    };
  };

  // Order viewing (ownership verification required)
  public query ({ caller }) func getOrder(orderId : Nat) : async Order {
    switch (orders.get(orderId)) {
      case (?order) {
        // Users can only view their own orders, admins can view all
        if (order.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
      case (null) { Runtime.trap("Order not found") };
    };
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let userOrders = orders.values().toArray().filter(
      func(order) { order.userId == caller }
    );
    userOrders;
  };

  // Admin only: view all pending orders
  public query ({ caller }) func getPendingOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view pending orders");
    };

    let pendingOrders = orders.values().toArray().filter(
      func(order) { order.status != #completed and order.status != #cancelled }
    );
    pendingOrders;
  };
};
