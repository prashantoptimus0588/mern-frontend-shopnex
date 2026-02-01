import React from 'react'
import { useSearchParams } from 'react-router-dom'

const SortOptions = () => {

    const [searchParams,setSearchParams]=useSearchParams();

    const handleSortChange = (e)=>{
        const sortBy=e.target.value;
        searchParams.set("sortBy",sortBy)
        setSearchParams(searchParams);
    }

  return (
    <div className='mb-4 flex items-center justify-end'> 
      <select 
        id="sort" 
        className='border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black p-2 bg-white text-gray-700 text-sm cursor-pointer hover:border-gray-400 transition-colors'
        onChange={handleSortChange}
        value={searchParams.get("sortBy") || "" }
        >
        <option value="">Default</option>
        <option value="priceAsc">Price: Low to High</option>
        <option value="priceDesc">Price: High to Low</option>
        <option value="popularity">Popularity</option>
      </select>
    </div>
  )
}

export default SortOptions
