import axios from "axios";
import baseApi from "@/api/baseApi";

export const createCommunity = async (data) => {
    const response = await baseApi.post("/communities", data);
    return response.data;
};

export const updateCommunity = async (id, data) => {
    const response = await baseApi.put(`/communities/${id}`, data);
    return response.data;
};

export const deleteCommunity = async (id) => {
    const response = await baseApi.delete(`/communities/${id}`);
    return response.data;
};
export const fetchCommunities = async () => {
    const response = await baseApi.get("/communities");
    return response.data;
};