import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom';
import { createProduct } from '../../redux/slices/adminProductSlice';
import axios from 'axios';
import { toast } from 'sonner';

const AddProductPage = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { loading } = useSelector((state) => state.adminProducts);

    const [productData, setProductData] = useState({
        name: "",
        description: "",
        price: "",
        countInStock: "",
        sku: "",
        category: "",
        brand: "",
        sizes: [],
        colors: [],
        collections: "",
        material: "",
        gender: "",
        images: []
    });

    const [uploading, setUploading] = useState(false); // Image uploading state

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("image", file);

        try {
            setUploading(true);
            const { data } = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/upload`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        "Authorization": `Bearer ${user.token}`
                    }
                }
            );
            setProductData((prevData) => ({
                ...prevData,
                images: [...prevData.images, { url: data.imageUrl, altText: "" }],
            }));
            toast.success("Image uploaded successfully!");
            setUploading(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to upload image");
            setUploading(false);
        }
    };

    const handleRemoveImage = (indexToRemove) => {
        setProductData((prevData) => ({
            ...prevData,
            images: prevData.images.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (productData.images.length === 0) {
            toast.error("Please upload at least one product image");
            return;
        }

        // Validation for collections if required by your schema
        if (!productData.collections || productData.collections.trim() === "") {
            toast.error("Please enter a collection name");
            return;
        }

        try {
            // Add createdBy (admin user ID) to product data
            const productWithAdmin = {
                ...productData,
                createdBy: user._id || user.id // Add the admin's user ID
            };
            
            await dispatch(createProduct(productWithAdmin)).unwrap();
            toast.success("Product created successfully!");
            navigate("/admin/products");
        } catch (error) {
            console.error("Create product error:", error);
            toast.error(error.message || "Failed to create product");
        }
    };

    return (
        <div className='max-w-5xl mx-auto p-6 shadow-md rounded-md bg-white'>
            <h2 className='text-3xl font-bold mb-6'>Add New Product</h2>
            <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className='mb-6'>
                    <label className='block font-semibold mb-2'>Product Name *</label>
                    <input
                        type="text"
                        name="name"
                        value={productData.name}
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        placeholder='Enter product name'
                        required
                    />
                </div>

                {/* Description */}
                <div className='mb-6'>
                    <label className='block font-semibold mb-2'>Description *</label>
                    <textarea
                        name='description'
                        value={productData.description}
                        onChange={handleChange}
                        className='w-full border border-gray-300 rounded-md p-2'
                        rows={4}
                        placeholder='Enter product description'
                        required
                    ></textarea>
                </div>

                {/* Price and Stock - Two columns */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
                    {/* Price */}
                    <div>
                        <label className='block font-semibold mb-2'>Price *</label>
                        <input
                            type='number'
                            name='price'
                            value={productData.price}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='0.00'
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    {/* Count In Stock */}
                    <div>
                        <label className='block font-semibold mb-2'>Count in Stock *</label>
                        <input
                            type='number'
                            name='countInStock'
                            value={productData.countInStock}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='0'
                            min="0"
                            required
                        />
                    </div>
                </div>

                {/* SKU, Category, Brand - Three columns */}
                <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-6'>
                    {/* SKU */}
                    <div>
                        <label className='block font-semibold mb-2'>SKU *</label>
                        <input
                            type='text'
                            name='sku'
                            value={productData.sku}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='SKU-001'
                            required
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className='block font-semibold mb-2'>Category</label>
                        <input
                            type='text'
                            name='category'
                            value={productData.category}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='e.g., Shoes, Clothing'
                        />
                    </div>

                    {/* Brand */}
                    <div>
                        <label className='block font-semibold mb-2'>Brand</label>
                        <input
                            type='text'
                            name='brand'
                            value={productData.brand}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='e.g., Nike, Adidas'
                        />
                    </div>
                </div>

                {/* Collections, Material, Gender - Three columns */}
                <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-6'>
                    {/* Collections */}
                    <div>
                        <label className='block font-semibold mb-2'>Collection *</label>
                        <input
                            type='text'
                            name='collections'
                            value={productData.collections}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='e.g., Summer 2024'
                            required
                        />
                        <p className='text-xs text-gray-500 mt-1'>Required field</p>
                    </div>

                    {/* Material */}
                    <div>
                        <label className='block font-semibold mb-2'>Material</label>
                        <input
                            type='text'
                            name='material'
                            value={productData.material}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                            placeholder='e.g., Cotton, Leather'
                        />
                    </div>

                    {/* Gender */}
                    <div>
                        <label className='block font-semibold mb-2'>Gender</label>
                        <select
                            name='gender'
                            value={productData.gender}
                            className='w-full border border-gray-300 rounded-md p-2'
                            onChange={handleChange}
                        >
                            <option value="">Select Gender</option>
                            <option value="Men">Men</option>
                            <option value="Women">Women</option>
                            <option value="Unisex">Unisex</option>
                        </select>
                    </div>
                </div>

                {/* Sizes */}
                <div className='mb-6'>
                    <label className='block font-semibold mb-2'>Sizes (comma-separated)</label>
                    <input
                        type='text'
                        name='sizes'
                        value={productData.sizes.join(", ")}
                        className='w-full border border-gray-300 rounded-md p-2'
                        onChange={(e) => {
                            setProductData({
                                ...productData,
                                sizes: e.target.value.split(",").map((size) => size.trim()).filter(size => size !== ""),
                            })
                        }}
                        placeholder='e.g., S, M, L, XL or 38, 40, 42'
                    />
                    <p className='text-sm text-gray-500 mt-1'>Separate sizes with commas</p>
                </div>

                {/* Colors */}
                <div className='mb-6'>
                    <label className='block font-semibold mb-2'>Colors (comma-separated)</label>
                    <input
                        type='text'
                        name='colors'
                        value={productData.colors.join(", ")}
                        className='w-full border border-gray-300 rounded-md p-2'
                        onChange={(e) => {
                            setProductData({
                                ...productData,
                                colors: e.target.value.split(",").map((color) => color.trim()).filter(color => color !== ""),
                            })
                        }}
                        placeholder='e.g., Red, Blue, Black'
                    />
                    <p className='text-sm text-gray-500 mt-1'>Separate colors with commas</p>
                </div>

                {/* Image Upload */}
                <div className='mb-6'>
                    <label className='block font-semibold mb-2'>Product Images *</label>
                    <input
                        type="file"
                        onChange={handleImageUpload}
                        className='w-full border border-gray-300 rounded-md p-2'
                        accept='image/*'
                        disabled={uploading}
                    />

                    {uploading && <p className='text-blue-500 mt-2'>Uploading Image...</p>}

                    {/* Image Preview */}
                    {productData.images.length > 0 && (
                        <div className='flex flex-wrap gap-4 mt-4'>
                            {productData.images.map((image, index) => (
                                <div key={index} className='relative'>
                                    <img
                                        src={image.url}
                                        alt={image.altText || "Product Image"}
                                        className='w-24 h-24 object-cover rounded-md shadow-sm'
                                    />
                                    <button
                                        type='button'
                                        onClick={() => handleRemoveImage(index)}
                                        className='absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600'
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Submit Buttons */}
                <div className='flex gap-4'>
                    <button
                        type='submit'
                        className='flex-1 bg-green-500 text-white py-2 rounded-md hover:bg-green-600 transition-colors disabled:bg-gray-400'
                        disabled={loading || uploading}
                    >
                        {loading ? "Creating Product..." : "Create Product"}
                    </button>
                    <button
                        type='button'
                        onClick={() => navigate("/admin/products")}
                        className='flex-1 bg-gray-500 text-white py-2 rounded-md hover:bg-gray-600 transition-colors'
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default AddProductPage