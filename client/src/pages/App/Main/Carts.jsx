
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-solid-svg-icons";
import useCart from "../../../context/useCart";

function Carts() {
  const { items, removeFromCart } = useCart();

  return (
    <section className="cart_page">
      <header className="cart_heading">
        <span className="cart_eyebrow">YOUR SHOPPING</span>
        <h1>Shopping cart</h1>
      </header>

      {items.length > 0 ? (
        <div className="cart_items">
          {items.map((item) => (
            <article
              className="cart_item"
              key={`${item.marketId}-${item.id}`}
            >
              <img src={item.image} alt={item.name} />
              <div className="cart_item_details">
                <span>{item.marketName}</span>
                <h2>{item.name}</h2>
                <p>Quantity: {item.quantity}</p>
              </div>
              <strong>
                ₦{(item.price * item.quantity).toLocaleString("en-NG")}
              </strong>
              <button
                className="remove_cart_item"
                onClick={() => removeFromCart(item.id, item.marketId)}
                aria-label={`Remove ${item.name} from cart`}
              >
                <FontAwesomeIcon icon={faTrashCan} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty_cart">
          <h2>Your cart is empty</h2>
          <p>Explore a market and add something you love.</p>
        </div>
      )}
    </section>
  );
}

export default Carts;