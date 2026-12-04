import { useParams } from "react-router-dom";

function SingleMarket() {
  const { marketId } = useParams();

  return (
    <section id="single_market">
      <h1>Market ID: {marketId}</h1>
    </section>
  );
}

export default SingleMarket;