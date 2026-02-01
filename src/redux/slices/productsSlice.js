import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../axiosInstance";

// ---------------------------------------
// 1. ASYNC THUNKS (API CALLS)
// ---------------------------------------

// Fetch Products with Filters
export const fetchProductByFilters = createAsyncThunk(
    "products/fetchByFilters",
    async ({ collection, size, color, gender, minPrice, maxPrice, sortBy, search, category, material, brand, limit }, { rejectWithValue }) => {
        try {
            const query = new URLSearchParams();
            if (collection) query.append("collection", collection);
            if (size) query.append("size", size);
            if (color) query.append("color", color);
            if (gender) query.append("gender", gender);
            if (minPrice) query.append("minPrice", minPrice);
            if (maxPrice) query.append("maxPrice", maxPrice);
            if (sortBy) query.append("sortBy", sortBy);
            if (search) query.append("search", search);
            if (category) query.append("category", category);
            if (material) query.append("material", material);
            if (brand) query.append("brand", brand);
            if (limit) query.append("limit", limit);

            const response = await axiosInstance.get(`/api/products?${query.toString()}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

// Fetch Single Product Details
export const fetchProductDetails = createAsyncThunk(
    "products/fetchProductDetails",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get(`/api/products/${id}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

// Update Product (Admin)
export const updatedProduct = createAsyncThunk(
    "products/updatedProduct",
    async ({ id, productData }, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.put(`/api/products/${id}`, productData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

// Fetch Similar Products
export const fetchSimilarProducts = createAsyncThunk(
    "products/fetchSimilarProducts",
    async ({ id }, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get(`/api/products/similar/${id}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response.data);
        }
    }
);

export const fetchBestSellers = createAsyncThunk(
    "products/fetchBestSellers",
    async () => {
        const res = await fetch("/api/products/best-seller");
        return res.json();
    }
);

// ---------------------------------------
// 2. SLICE (STATE MANAGEMENT)
// ---------------------------------------

const productSlice = createSlice({
    name: "products",
    initialState: {
        products: [],          // Array for the Shop page
        selectedProduct: null, // Object for the Product Details page
        similarProducts: [],
        bestSellers: [],
        loading: false,
        error: null,
        filters: {
            category: "",
            size: "",
            color: "",
            gender: "",
            brand: "",
            minPrice: "",
            maxPrice: "",
            sortBy: "",
            search: "",
            material: "",
            collection: "",
        }
    },
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {
                category: "",
                size: "",
                color: "",
                gender: "",
                brand: "",
                minPrice: "",
                maxPrice: "",
                sortBy: "",
                search: "",
                material: "",
                collection: "",
            }
        },
        clearSelectedProduct: (state) => {
            state.selectedProduct = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // === FETCH ALL PRODUCTS ===
            .addCase(fetchProductByFilters.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductByFilters.fulfilled, (state, action) => {
                state.loading = false;
                state.products = Array.isArray(action.payload) ? action.payload : []
            })
            .addCase(fetchProductByFilters.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // === FETCH SINGLE PRODUCT ===
            .addCase(fetchProductDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedProduct = action.payload;
            })
            .addCase(fetchProductDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // === UPDATE PRODUCT ===
            .addCase(updatedProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updatedProduct.fulfilled, (state, action) => {
                state.loading = false;
                const updatedProduct = action.payload;
                const index = state.products.findIndex(
                    (product) => product._id === updatedProduct._id
                );
                if (index !== -1) {
                    state.products[index] = updatedProduct;
                }
            })
            .addCase(updatedProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // === FETCH SIMILAR PRODUCTS ===
            .addCase(fetchSimilarProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.similarProducts = action.payload;
            })
            .addCase(fetchSimilarProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })

            // Bestseller
            .addCase(fetchBestSellers.fulfilled, (state, action) => {
                state.bestSellers = action.payload || [];
            });
    },
});

export const { setFilters, clearFilters, clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;