import React from 'react'
import { Link } from 'react-router-dom'



const ProductGrid = ({products,loading,error}) => {
  if(loading){
    return <p>Loading...</p>
  }
  if(error){
    return <p>Error {error}</p>
  }

  // 1. SAFETY CHECK: Ensure products is an array before mapping
  if (!products || products.length === 0) {
    return <p className="text-center text-gray-500">No products found.</p>
  }

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
      {products.map((product,index)=>(
        <Link key={index} to={`/product/${product._id}`} className='block'>
            <div className='bg-white p-4 rounded-lg'>
                <div className='w-full h-96 mb-4'>
                    {/* 2. SAFETY CHECK: Check if image exists before rendering */}
                    {product.images && product.images.length > 0 ? (
                        <img 
                            src={product.images[0].url} 
                            alt={product.images[0].altText || product.name} 
                            className='w-full h-full object-cover rounded-lg'
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                            No Image
                        </div>
                    )}
                </div>
                <h3 className='text-sm mb-2'>{product.name}</h3>
                <p className='text-gray-500 font-medium text-sm tracking-tighter'>Rs {product.price}</p>
            </div>
        </Link>
      ))}
    </div>
  )
}

export default ProductGrid
