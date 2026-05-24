import baseApi from "@/api/baseApi";

// ==========================================
// CREATE COMMUNITY
// ==========================================
export const createCommunity = async (data) => {
  const response = await baseApi.post("/communities", data);
  return response.data;
};

// ==========================================
// UPDATE COMMUNITY
// ==========================================
export const updateCommunity = async (id, data) => {
  const response = await baseApi.put(`/communities/${id}`, data);
  return response.data;
};

// ==========================================
// DELETE COMMUNITY
// ==========================================
export const deleteCommunity = async (id) => {
  const response = await baseApi.delete(`/communities/${id}`);
  return response.data;
};

// ==========================================
// GET USER COMMUNITIES
// ==========================================
export const fetchCommunities = async () => {
  const response = await baseApi.get("/communities");
  return response.data;
};

// ==========================================
// GET COMMUNITY BY ID
// ==========================================
export const fetchCommunityById = async (id) => {
  const response = await baseApi.get(`/communities/${id}`);
  return response.data;
};

// ==========================================
// GET COMMUNITY MEMBERS
// ==========================================
export const fetchCommunityMembers = async (id) => {
  const response = await baseApi.get(`/communities/${id}/members`);
  return response.data;
};

// ==========================================
// JOIN COMMUNITY (PASSWORD REQUIRED)
// ==========================================
export const joinCommunity = async ({ communityId, password }) => {
  const response = await baseApi.post(
    `/communities/${communityId}/join`,
    { password }
  );
  return response.data;
};

// ==========================================
// LEAVE COMMUNITY
// ==========================================
export const leaveCommunity = async (id) => {
  const response = await baseApi.post(`/communities/${id}/leave`);
  return response.data;
};

// ==========================================
// DISCOVER COMMUNITIES
// ==========================================
export const fetchDiscoverCommunities = async () => {
  const response = await baseApi.get("/communities/discover");
  return response.data;
};