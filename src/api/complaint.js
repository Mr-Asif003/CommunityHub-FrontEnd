import baseApi from "./baseApi";

// ✅ Get all complaints of a community
const getComplaints = async (communityId) => {
  const response = await baseApi.get(
    `/communities/${communityId}/complaints`
  );

  return response.data;
};

// ✅ Create complaint
const createComplaint = async (communityId, complaintData) => {
  const response = await baseApi.post(
    `/communities/${communityId}/complaints`,
    complaintData
  );

  return response.data;
};

// ✅ Update/Edit complaint
const updateComplaint = async (
  communityId,
  complaintId,
  updatedData
) => {
  const response = await baseApi.put(
    `/communities/${communityId}/complaints/${complaintId}`,
    updatedData
  );

  return response.data;
};

// ✅ Reply to complaint
const replyToComplaint = async (
  communityId,
  complaintId,
  replyData
) => {
  const response = await baseApi.post(
    `/communities/${communityId}/complaints/${complaintId}/reply`,
    replyData
  );

  return response.data;
};

// ✅ Delete complaint (if backend supports it)
const deleteComplaint = async (communityId, complaintId) => {
  const response = await baseApi.delete(
    `/communities/${communityId}/complaints/${complaintId}`
  );

  return response.data;
};

const complaintApi = {
  getComplaints,
  createComplaint,
  updateComplaint,
  replyToComplaint,
  deleteComplaint,
};

export default complaintApi;