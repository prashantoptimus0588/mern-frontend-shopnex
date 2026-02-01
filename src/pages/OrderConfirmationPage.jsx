import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../redux/slices/cartSlice';


const OrderConfirmationPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // ✅ CORRECT: Get checkout data (not order)
    const { checkout } = useSelector((state) => state.checkout);

    // Clear the cart when checkout is confirmed 
    useEffect(() => {
        if (checkout && checkout._id) {
            dispatch(clearCart());
            localStorage.removeItem("cart");
        } else {
            // If no checkout data, redirect to orders page
            navigate("/my-orders");
        }
    }, [checkout, dispatch, navigate]);

    const calculateEstimateDelivery = (createdDate) => {
        const orderDate = new Date(createdDate);
        orderDate.setDate(orderDate.getDate() + 10); // Add 10 days
        return orderDate.toLocaleDateString();
    }

    // Show loading if no checkout data yet
    if (!checkout) {
        return (
            <div className='max-w-4xl mx-auto p-6 text-center'>
                <p>Loading order details...</p>
            </div>
        );
    }

    return (
        <div className='max-w-4xl mx-auto p-6 bg-white'>
            <h1 className='text-4xl font-bold text-center text-emerald-700 mb-8'>
                Thanks for your order!
            </h1>

            <div className='p-6 rounded-lg border border-gray-400'>
                <div className='flex justify-between items-start mb-20'>
                    {/* Order Id and Date  */}
                    <div>
                        <h2 className='text-xl font-semibold'>
                            Order ID: {checkout._id}
                        </h2>
                        <p className='text-gray-600'>
                            Order date: {new Date(checkout.createdAt).toLocaleString()}
                        </p>
                        <p className='text-sm text-gray-500 mt-2'>
                            Payment Status: <span className={`font-semibold ${
                                checkout.paymentStatus === 'paid' ? 'text-green-600' : 
                                checkout.paymentStatus === 'pending' ? 'text-yellow-600' : 
                                'text-red-600'
                            }`}>
                                {checkout.paymentStatus.charAt(0).toUpperCase() + checkout.paymentStatus.slice(1)}
                            </span>
                        </p>
                    </div>
                    {/* Estimated Delivery */}
                    <div className='text-right'>
                        <p className='text-emerald-700 text-sm font-medium'>
                            Estimated Delivery: {calculateEstimateDelivery(checkout.createdAt)}
                        </p>
                    </div>
                </div>

                {/* Ordered Items - ✅ Using checkoutItems */}
                <div className='mb-20'>
                    {checkout.checkoutItems && checkout.checkoutItems.map((item) => (
                        <div key={item.productId} className='flex items-center justify-between mb-4 pb-4 border-b border-gray-200'>
                            <div className='flex items-center'>
                                <img 
                                    src={item.image} 
                                    alt={item.name}
                                    className='w-16 h-16 object-cover rounded-md mr-4'
                                />
                                <div>
                                    <p className='font-medium'>{item.name}</p>
                                    <p className='text-sm text-gray-500'>Qty: {item.quantity}</p>
                                    {/* Show size and color if available */}
                                    {(item.size || item.color) && (
                                        <p className='text-xs text-gray-400 mt-1'>
                                            {item.size && `Size: ${item.size}`}
                                            {item.size && item.color && ' | '}
                                            {item.color && `Color: ${item.color}`}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className='text-right'>
                                <p className='text-lg font-semibold'>Rs {item.price}</p>
                            </div>
                        </div>
                    ))}
                    
                    {/* Total Price */}
                    <div className='flex justify-end mt-6 pt-4 border-t-2 border-gray-300'>
                        <div className='text-right'>
                            <p className='text-sm text-gray-600'>Total Amount</p>
                            <p className='text-2xl font-bold text-emerald-700'>Rs {checkout.totalPrice}</p>
                        </div>
                    </div>
                </div>

                {/* Payment and delivery info */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                    {/* Payment Info  */}
                    <div>
                        <h4 className='text-lg font-semibold mb-2'>Payment</h4>
                        <p className='text-gray-700 font-medium'>{checkout.paymentMethod}</p>
                        <p className='text-sm text-gray-500 mt-1'>
                            Status: <span className={
                                checkout.isPaid ? 'text-green-600 font-semibold' : 
                                'text-yellow-600 font-semibold'
                            }>
                                {checkout.isPaid ? 'Paid' : 'Pending'}
                            </span>
                        </p>
                        {checkout.isPaid && checkout.paidAt && (
                            <p className='text-xs text-gray-400 mt-1'>
                                Paid on: {new Date(checkout.paidAt).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                    
                    {/* Delivery Info */}
                    <div>
                        <h4 className='text-lg font-semibold mb-2'>Delivery</h4>
                        <p className='text-gray-700'>{checkout.shippingAddress.address}</p>
                        <p className='text-gray-600'>
                            {checkout.shippingAddress.city}, {checkout.shippingAddress.country}
                        </p>
                        <p className='text-sm text-gray-500 mt-1'>
                            Postal Code: {checkout.shippingAddress.postalCode}
                        </p>
                    </div>
                </div>

                {/* Order Status Badge */}
                {checkout.orderStatus && (
                    <div className='mt-6 p-4 bg-blue-50 rounded-lg'>
                        <p className='text-sm text-gray-600'>Order Status:</p>
                        <p className='text-lg font-semibold text-blue-700 capitalize'>
                            {checkout.orderStatus}
                        </p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className='mt-8 flex justify-center gap-4'>
                    <button 
                        onClick={() => navigate('/my-orders')}
                        className='px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition'
                    >
                        View My Orders
                    </button>
                    <button 
                        onClick={() => navigate('/')}
                        className='px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition'
                    >
                        Continue Shopping
                    </button>
                </div>

                {/* Payment Info Note */}
                {checkout.paymentStatus === 'pending' && (
                    <div className='mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg'>
                        <p className='text-sm text-yellow-800'>
                            ⏳ <strong>Payment Pending:</strong> Your order will be processed once the payment is confirmed.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default OrderConfirmationPage