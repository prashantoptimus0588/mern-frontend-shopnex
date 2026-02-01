import React, { useEffect, useRef, useState } from 'react'
import { FaFilter } from 'react-icons/fa';
import FilterSidebar from '../components/Products/FilterSidebar';
import SortOptions from '../components/Products/SortOptions';
import ProductGrid from '../components/Products/ProductGrid';
import { useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductByFilters } from '../redux/slices/productsSlice';

const CollectionPage = () => {

  const {collection} = useParams(); 
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const {products,loading,error} = useSelector((state)=>state.products);
  const queryParams = Object.fromEntries([...searchParams]);

  const sidebarRef=useRef(null);
  const [isSidebarOpen,setIsSidebarOpen]=useState(false);

  useEffect(()=>{
    dispatch(fetchProductByFilters({collection,...queryParams}))
  },[dispatch,collection,searchParams]);

  const toggleSidebarOpen=()=>{
    setIsSidebarOpen(!isSidebarOpen);
  }

  const handleClicksOutside=(e)=>{
    //Close Sidebar if clicked outside
    if(sidebarRef.current && !sidebarRef.current.contains(e.target)){
        setIsSidebarOpen(false);
    }
  }

  useEffect(()=>{
    //Add Event listener for clicks
    document.addEventListener("mousedown",handleClicksOutside);
    //Clean event Listener
    return () => {document.removeEventListener("mousedown", handleClicksOutside);
  };
  },[]);


  return (
    <div className='flex flex-col lg:flex-row'>
        {/* Mobile filter button */}
        <button 
            className='lg:hidden p-2 flex justify-center items-center'
            onClick={toggleSidebarOpen}>
            <FaFilter className='mr-2'/> Filters
        </button>

        {/* Filter Sidebar */}
        <div 
            ref={sidebarRef} 
            className={`fixed inset-y-0 z-50 left-0 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out overflow-y-auto
            ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
            lg:static lg:translate-x-0`} >
            <FilterSidebar/> 
        </div>

        <div className='flex-grow p-4'>
            <h2 className='text-2xl uppercase mb-4'>All Collection</h2>

            {/* Sort Options */}
            <SortOptions/>

            {/* Product Grid */}
            <ProductGrid products={products} loading={loading} error={error}/>

        </div>
      
    </div>
  )
}

export default CollectionPage
