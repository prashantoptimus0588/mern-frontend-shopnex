import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProductDetails } from '../../redux/slices/productsSlice';
import { updateProduct } from '../../redux/slices/adminProductSlice';
import axios from 'axios';
import { toast } from 'sonner';

const EditProductPage = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {id} = useParams();
    const {selectedProduct,loading,error} = useSelector((state)=>state.products)
    
    const {user} = useSelector((state)=>state.auth);
    

    const [productData,setProductData]=useState({
        name:"",
        description:"",
        price:"",
        countInStock:"",
        sku:"",
        category:"",
        brand:"",
        sizes:[],
        colors:[],
        collections:"",
        material:"",
        gender:"",
        images:[]
    })

    const [uploading,setUploading] = useState(false); //Image uploading state
    const [deletingImage, setDeletingImage] = useState(false); // Image deleting state

    useEffect(()=>{
        if(id){
            dispatch(fetchProductDetails(id));
        }
    },[dispatch,id])

    

    useEffect(()=>{
        if(selectedProduct){
            setProductData(selectedProduct);
        }
    },[selectedProduct]);

    const handleChange=(e)=>{
        const {name,value}=e.target;
        setProductData((prevData)=>({...productData,[name]:value}));
    }


    const handleImageUpload=async(e)=>{
        const file=e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("image",file);

        try {
            setUploading(true);
            const {data} = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/upload`,
                formData,
                {
                    headers:{
                        "Content-Type":"multipart/form-data",
                        "Authorization": `Bearer ${user.token}`
                    }
                }
            );
            setProductData((prevData)=>({
                ...prevData,
                images:[...prevData.images,{url:data.imageUrl,altText:""}],
            }));
            toast.success("Image uploaded successfully!");
            setUploading(false);

        } catch (error) {
            console.error(error);
            toast.error("Failed to upload image");
            setUploading(false);
        }
    }

    // NEW: Handle image deletion
    const handleImageDelete = async (indexToDelete, imageUrl) => {
        // Confirm deletion
        const confirmDelete = window.confirm("Are you sure you want to delete this image?");
        if (!confirmDelete) return;

        try {
            setDeletingImage(true);

            

            // Remove image from state
            setProductData((prevData) => ({
                ...prevData,
                images: prevData.images.filter((_, index) => index !== indexToDelete)
            }));

            toast.success("Image deleted successfully!");
            setDeletingImage(false);

        } catch (error) {
            console.error("Error deleting image:", error);
            toast.error("Failed to delete image");
            setDeletingImage(false);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            await dispatch(updateProduct({ id, productData })).unwrap();
            toast.success("Product updated successfully!");
            navigate("/admin/products");
        } catch (error) {
            toast.error("Failed to update product");
            console.error(error);
        }
    };


    if(loading) return <p className="text-center p-8">Loading...</p>
    if(error) return <p className="text-center p-8 text-red-500">Error: {error}</p>

  return (
    <div className='max-w-5xl mx-auto p-6 shadow-md rounded-md bg-white'>
      <h2 className='text-3xl font-bold mb-6'>Edit Product</h2>
      <form onSubmit={handleSubmit}>
        {/* Name */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Product Name</label>
            <input 
                type="text" 
                name="name"
                value={productData.name}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                required
            />
        </div>

        {/* Description */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Description</label>
            <textarea 
                name='description'
                value={productData.description}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2' 
                rows={4}
                required           
            ></textarea>
        </div>

        {/* Price */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Price</label>
            <input 
                type='number'
                name='price'
                value={productData.price}
                className='w-full border border-gray-300 rounded-md p-2' 
                onChange={handleChange}
                required           
            />
        </div>

        {/* Count In Stock */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Count in stock</label>
            <input 
                type='number'
                name='countInStock'
                value={productData.countInStock}
                className='w-full border border-gray-300 rounded-md p-2' 
                onChange={handleChange}
                required           
            />
        </div>

        {/* SKU */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>SKU</label>
            <input 
                type='text'
                name='sku'
                value={productData.sku}
                className='w-full border border-gray-300 rounded-md p-2' 
                onChange={handleChange}
                required           
            />
        </div>

        {/* Sizes */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Sizes (comma-separated)</label>
            <input 
                type='text'
                name='sizes'
                value={productData.sizes.join(", ")}
                className='w-full border border-gray-300 rounded-md p-2' 
                onChange={(e)=>{
                    setProductData({
                        ...productData,
                        sizes:e.target.value.split(",").map((size)=> size.trim()),
                    })
                }}
                required           
            />
        </div>

        
        {/* Colors */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Colors (comma-separated)</label>
            <input 
                type='text'
                name='colors'
                value={productData.colors.join(", ")}
                className='w-full border border-gray-300 rounded-md p-2' 
                onChange={(e)=>{
                    setProductData({
                        ...productData,
                        colors:e.target.value.split(",").map((color)=> color.trim()),
                    })
                }}
                required           
            />
        </div>

        {/* Image Upload with Delete */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Product Images</label>
            <input 
                type="file" 
                onChange={handleImageUpload}
                className='w-full border border-gray-300 rounded-md p-2'
                accept='image/*'
                disabled={uploading || deletingImage}
            />

            {uploading && <p className='text-blue-500 mt-2'>Uploading Image...</p>}
            {deletingImage && <p className='text-red-500 mt-2'>Deleting Image...</p>}

            {/* Image Preview with Delete Button */}
            <div className='flex flex-wrap gap-4 mt-4'>
                {productData.images && productData.images.map((image, index) => (
                    <div key={index} className='relative group'>
                        <img 
                            src={image.url} 
                            alt={image.altText || "Product Image"} 
                            className='w-24 h-24 object-cover rounded-md shadow-sm border-2 border-gray-200'
                        />
                        
                        {/* Delete Button - appears on hover */}
                        <button
                            type='button'
                            onClick={() => handleImageDelete(index, image.url)}
                            disabled={deletingImage}
                            className='absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 
                                     flex items-center justify-center hover:bg-red-600 transition-all
                                     opacity-0 group-hover:opacity-100 shadow-lg disabled:opacity-50'
                            title='Delete image'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>

                        {/* Image number badge */}
                        <span className='absolute -bottom-2 -left-2 bg-blue-500 text-white text-xs 
                                       rounded-full w-6 h-6 flex items-center justify-center'>
                            {index + 1}
                        </span>
                    </div>
                ))}
            </div>

            {productData.images && productData.images.length === 0 && (
                <p className='text-gray-500 text-sm mt-2'>No images uploaded yet</p>
            )}
        </div>

        {/* Submit Button */}
        <div className='flex gap-4'>
            <button 
                type='submit'
                className='flex-1 bg-green-500 text-white py-2 rounded-md hover:bg-green-600 
                         transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed'
                disabled={uploading || deletingImage}
            >
                Update Product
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

export default EditProductPage