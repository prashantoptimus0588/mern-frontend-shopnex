import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import ProductGrid from "./ProductGrid";
import { fetchBestSellers, fetchProductDetails, fetchSimilarProducts } from "../../redux/slices/productsSlice";
import { addToCart } from "../../redux/slices/cartSlice";

const ProductDetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct, loading, error, similarProducts } = useSelector(
    (state) => state.products
  );
  const { user, guestId } = useSelector((state) => state.auth);

  const [mainImage, setMainImage] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const productFetchId = productId || id;

  /* ---------------- FETCH PRODUCT ---------------- */
  useEffect(() => {
    if (productFetchId) {
      dispatch(fetchProductDetails(productFetchId));
      dispatch(fetchSimilarProducts({ id: productFetchId }));
    }
  }, [dispatch, productFetchId]);

  useEffect(() => {
    dispatch(fetchBestSellers());
    }, [dispatch]);

  /* ---------------- SET MAIN IMAGE ---------------- */
  useEffect(() => {
    if (selectedProduct?.images?.length) {
      setMainImage(selectedProduct.images[0].url);
    }
  }, [selectedProduct]);

  /* ---------------- QUANTITY ---------------- */
  const handleQuantityChange = (type) => {
    if (type === "plus") {
      setQuantity((prev) => prev + 1);
    }
    if (type === "minus" && quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  /* ---------------- ADD TO CART ---------------- */
  const handleAddToCart = async () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select both size and color", { duration: 1000 });
      return;
    }

    try {
      setIsButtonDisabled(true);

      await dispatch(
        addToCart({
          productId: productFetchId,
          quantity,
          size: selectedSize,
          color: selectedColor,
          guestId,
          userId: user?._id,
        })
      ).unwrap();

      toast.success("Product added to cart", { duration: 1000 });
    } catch (err) {
      toast.error("Failed to add product");
    } finally {
      setIsButtonDisabled(false);
    }
  };

  /* ---------------- RENDER ---------------- */
  return (
    <div className="p-6">
      {/* Loading / Error (does NOT stop rendering) */}
      {loading && <p className="text-center mt-10">Loading...</p>}
      {error && (
        <p className="text-center mt-10 text-red-500">Error: {error}</p>
      )}

      {selectedProduct && (
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
          <div className="flex flex-col md:flex-row">
            {/* Thumbnails (Desktop) */}
            <div className="hidden md:flex flex-col space-y-4 mr-6">
              {selectedProduct?.images?.map((img, idx) => (
                <img
                  key={idx}
                  src={img.url}
                  alt={img.altText || `Thumbnail ${idx}`}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${
                    mainImage === img.url
                      ? "border-black"
                      : "border-gray-300"
                  }`}
                  onClick={() => setMainImage(img.url)}
                />
              ))}
            </div>

            {/* Main Image */}
            <div className="md:w-1/2">
              <img
                src={mainImage || selectedProduct?.images?.[0]?.url}
                alt="Product"
                className="w-full rounded-lg object-cover"
              />
            </div>

            {/* Right Side */}
            <div className="md:w-1/2 md:ml-10">
              <h1 className="text-3xl font-semibold mb-2">
                {selectedProduct.name}
              </h1>

              <p className="line-through text-gray-500">
                Rs {selectedProduct.originalPrice}
              </p>
              <p className="text-xl mb-3">Rs {selectedProduct.price}</p>

              <p className="text-gray-600 mb-4">
                {selectedProduct.description}
              </p>

              {/* Colors */}
              <div className="mb-4">
                <p>Color:</p>
                <div className="flex gap-2 mt-2">
                  {selectedProduct?.colors?.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full border ${
                        selectedColor === color
                          ? "border-4 border-black"
                          : "border-gray-300"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="mb-4">
                <p>Size:</p>
                <div className="flex gap-2 mt-2">
                  {selectedProduct?.sizes?.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border rounded ${
                        selectedSize === size
                          ? "bg-black text-white"
                          : ""
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6 flex items-center gap-4">
                <button
                  onClick={() => handleQuantityChange("minus")}
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => handleQuantityChange("plus")}
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  +
                </button>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                disabled={isButtonDisabled}
                className={`w-full py-2 rounded text-white ${
                  isButtonDisabled
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-black hover:bg-gray-900"
                }`}
              >
                {isButtonDisabled ? "Adding..." : "ADD TO CART"}
              </button>

              {/* Characteristics */}
              <div className="mt-10">
                <h3 className="text-xl font-bold mb-3">Characteristics</h3>
                <p>
                  <strong>Brand:</strong> {selectedProduct.brand}
                </p>
                <p>
                  <strong>Material:</strong> {selectedProduct.material}
                </p>
              </div>
            </div>
          </div>

          {/* Similar Products */}
          <div className="mt-20">
            <h2 className="text-2xl text-center mb-4">
              You may also like
            </h2>
            {similarProducts?.length ? (
              <ProductGrid products={similarProducts} />
            ) : (
              <p className="text-center text-gray-500">
                No similar products found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
