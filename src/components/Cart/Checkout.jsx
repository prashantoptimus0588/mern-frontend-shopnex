import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { createCheckout } from '../../redux/slices/checkoutSlice';
import axiosInstance from '../../axiosInstance';

const Checkout = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { cart, loading, error } = useSelector((state) => state.cart);
    const { user } = useSelector((state) => state.auth);
    const [checkoutId, setCheckoutId] = useState(null);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [shippingAddress, setShippingAddress] = useState({
        firstName: "",
        lastName: "",
        address: "",
        city: "",
        postalCode: "",
        country: "",
        phone: "",
    });


    // Ensure cart is loaded before proceeding
    useEffect(() => {
        if (!cart || !cart.products || cart.products.length === 0) {
            navigate("/");
        }
    }, [cart, navigate])

    // Load Razorpay script
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            
            // Check if script is already loaded
            if (window.Razorpay) {
                resolve(true);
            } else {
                document.body.appendChild(script);
            }
        });
    };

    const handleCreateCheckout = async (e) => {
        e.preventDefault();
        if (cart && cart.products.length > 0) {
            const res = await dispatch(
                createCheckout({
                    checkoutItems: cart.products,
                    shippingAddress,
                    paymentMethod: "Razorpay",
                    totalPrice: cart.totalPrice,
                })
            );
            if (res.payload && res.payload._id) {
                setCheckoutId(res.payload._id); //set checkout ID if checkout was successful
            }
        }
    }

    const handleFinalizeCheckout = async (checkoutId) => {
        try {
            const response = await axiosInstance.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/finalize`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    }
                }
            );
            navigate("/order-confirmation")  // navigate to confirmation

        } catch (error) {
            console.log(error);
        }
    }

    const handleRazorpayPayment = async () => {
        setPaymentLoading(true);

        try {
            // Load Razorpay script
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                alert('Razorpay SDK failed to load. Please check your internet connection.');
                setPaymentLoading(false);
                return;
            }

            // Get Razorpay key from backend
            const { data: keyData } = await axiosInstance.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/payment/razorpay/key`
            );

            // Create Razorpay order on backend
            const { data: orderData } = await axiosInstance.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/payment/razorpay/create-order`,
                {
                    amount: cart.totalPrice,
                    currency: 'INR',
                    receipt: `receipt_${checkoutId}`,
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                    },
                }
            );

            // Razorpay payment options
            const options = {
                key: keyData.key,
                amount: orderData.order.amount,
                currency: orderData.order.currency,
                name: 'Your Store Name', // Change this to your store name
                description: 'Purchase from Your Store',
                order_id: orderData.order.id,
                handler: async function (response) {
                    try {
                        // Verify payment on backend
                        const { data } = await axiosInstance.post(
                            `${import.meta.env.VITE_BACKEND_URL}/api/payment/razorpay/verify`,
                            {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                checkoutId: checkoutId,
                            },
                            {
                                headers: {
                                    Authorization: `Bearer ${localStorage.getItem("userToken")}`,
                                },
                            }
                        );

                        if (data.success) {
                            // Update checkout payment status
                            await handlePaymentSuccess({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            });
                        } else {
                            alert('Payment verification failed. Please contact support.');
                        }
                    } catch (error) {
                        console.error('Payment verification error:', error);
                        alert('Payment verification failed. Please contact support.');
                    }
                },
                prefill: {
                    name: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
                    email: user?.email || '',
                    contact: shippingAddress.phone || '',
                },
                notes: {
                    checkout_id: checkoutId,
                    address: shippingAddress.address,
                },
                theme: {
                    color: '#000000', // Change to your brand color
                },
                method: {
                    upi: true,
                    card: true,
                    netbanking: true,
                    wallet: true,
                },
                modal: {
                    ondismiss: function () {
                        setPaymentLoading(false);
                        alert('Payment cancelled. Please try again.');
                    }
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
            setPaymentLoading(false);

        } catch (error) {
            console.error('Payment error:', error);
            alert('Payment failed. Please try again.');
            setPaymentLoading(false);
        }
    };

    const handlePaymentSuccess = async (paymentDetails) => {
        try {
            const response = await axiosInstance.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/pay`,
                { paymentStatus: "paid", paymentDetails: paymentDetails },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("userToken")}`
                    }
                }
            );
            await handleFinalizeCheckout(checkoutId);  // Finalize checkout if payment is success
        } catch (error) {
            console.log(error);
            alert('Failed to update payment status. Please contact support.');
        }
    }

    if (loading) {
        return <p>Loading Cart...</p>
    }
    if (error) {
        return <p>Error : {error}</p>
    }

    if (!cart || !cart.products || cart.products.length === 0) {
        return <p>Your cart is empty</p>
    }

    return (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto my-10 px-6 tracking-tighter'>
            {/* Left Section */}
            <div className='bg-white rounded-lg p-6'>
                <h2 className='text-2xl uppercase mb-6'>Checkout</h2>
                <form onSubmit={handleCreateCheckout}>
                    <h3 className='text-lg mb-4'>Contact Details</h3>
                    <div className='mb-4'>
                        <label className='block text-gray-700'>Email</label>
                        <input
                            type="email"
                            value={user ? user.email : ""}
                            className='w-full p-2 border rounded'
                            disabled />
                    </div>
                    <h3 className='text-lg mb-4'>Delivery</h3>
                    <div className='mb-4 grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-gray-700'>First Name</label>
                            <input
                                type="text"
                                value={shippingAddress.firstName}
                                onChange={(e) => {
                                    setShippingAddress({
                                        ...shippingAddress, firstName: e.target.value,
                                    })
                                }}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                        <div>
                            <label className='block text-gray-700'>Last Name</label>
                            <input
                                type="text"
                                value={shippingAddress.lastName}
                                onChange={(e) => {
                                    setShippingAddress({
                                        ...shippingAddress, lastName: e.target.value,
                                    })
                                }}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                    </div>
                    <div className='mb-4'>
                        <label className='block text-gray-700'>Address</label>
                        <input
                            type="text"
                            value={shippingAddress.address}
                            onChange={(e) => {
                                setShippingAddress({
                                    ...shippingAddress, address: e.target.value,
                                })
                            }}
                            className='w-full p-2 border rounded'
                            required
                        />
                    </div>

                    <div className='mb-4 grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-gray-700'>City</label>
                            <input
                                type="text"
                                value={shippingAddress.city}
                                onChange={(e) => {
                                    setShippingAddress({
                                        ...shippingAddress, city: e.target.value,
                                    })
                                }}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                        <div>
                            <label className='block text-gray-700'>Postal Code</label>
                            <input
                                type="text"
                                value={shippingAddress.postalCode}
                                onChange={(e) => {
                                    setShippingAddress({
                                        ...shippingAddress, postalCode: e.target.value,
                                    })
                                }}
                                className='w-full p-2 border rounded'
                                required
                            />
                        </div>
                    </div>

                    <div className='mb-4'>
                        <label className='block text-gray-700'>Country</label>
                        <input
                            type="text"
                            value={shippingAddress.country}
                            onChange={(e) => {
                                setShippingAddress({
                                    ...shippingAddress, country: e.target.value,
                                })
                            }}
                            className='w-full p-2 border rounded'
                            required
                        />
                    </div>

                    <div className='mb-4'>
                        <label className='block text-gray-700'>Phone</label>
                        <input
                            type="tel"
                            value={shippingAddress.phone}
                            onChange={(e) => {
                                setShippingAddress({
                                    ...shippingAddress, phone: e.target.value,
                                })
                            }}
                            className='w-full p-2 border rounded'
                            placeholder='+91 1234567890'
                            required
                        />
                    </div>

                    <div className='mt-6'>
                        {!checkoutId ? (
                            <button
                                type='submit'
                                className='w-full bg-black text-white py-3 rounded hover:bg-gray-800 transition-colors'
                            >
                                Continue To Payment
                            </button>
                        ) : (
                            <div>
                                <h3 className='text-lg mb-4 font-semibold'>Pay Securely</h3>
                                
                                {/* Payment Methods Info */}
                                <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4'>
                                    <p className='text-sm text-gray-700 mb-2'>
                                        <strong>Accepted Payment Methods:</strong>
                                    </p>
                                    <div className='flex flex-wrap gap-2 text-xs text-gray-600'>
                                        <span className='bg-white px-3 py-1 rounded border'>💳 UPI</span>
                                        <span className='bg-white px-3 py-1 rounded border'>💳 Cards</span>
                                        <span className='bg-white px-3 py-1 rounded border'>🏦 Net Banking</span>
                                        <span className='bg-white px-3 py-1 rounded border'>👛 Wallets</span>
                                    </div>
                                </div>

                                {/* Razorpay Payment Button */}
                                <button
                                    type='button'
                                    onClick={handleRazorpayPayment}
                                    disabled={paymentLoading}
                                    className='w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2'
                                >
                                    {paymentLoading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            🔒 Pay ₹{cart.totalPrice?.toLocaleString()}
                                        </>
                                    )}
                                </button>

                                <p className='text-xs text-gray-500 text-center mt-3'>
                                    Secured by Razorpay | Your payment information is encrypted
                                </p>
                            </div>
                        )}
                    </div>

                </form>
            </div>

            {/* Right Section  */}
            <div className='bg-gray-50 p-6 rounded-lg'>
                <h3 className='text-lg mb-4'>Order Summary</h3>
                <div className='border-t py-4 mb-4'>
                    {cart.products.map((product, index) => (
                        <div
                            key={index}
                            className='flex items-start justify-between py-2 border-b border-gray-200'
                        >
                            <div className='flex items-start'>
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className='w-20 h-24 object-cover mr-4'
                                />
                                <div>
                                    <h3 className='text-md'>{product.name}</h3>
                                    <p className='text-gray-500'>{product.size}</p>
                                    <p className='text-gray-500'>{product.color}</p>
                                </div>
                            </div>
                            <p className='text-xl'>₹{product.price?.toLocaleString()}</p>

                        </div>
                    ))}
                </div>

                <div className='flex justify-between items-center text-lg mb-4'>
                    <p>Subtotal</p>
                    <p>₹{cart.totalPrice?.toLocaleString()}</p>
                </div>

                <div className='flex justify-between items-center text-lg'>
                    <p>Shipping</p>
                    <p>Free</p>
                </div>

                <div className='flex justify-between items-center text-lg mt-4 border-t pt-4'>
                    <p className='font-semibold'>Total</p>
                    <p className='font-semibold'>₹{cart.totalPrice?.toLocaleString()}</p>
                </div>

            </div>

        </div>
    )
}

export default Checkout