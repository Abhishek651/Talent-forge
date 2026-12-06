import api from "@/lib/api-client";

/**
 * @function getResumeDetails
 * @description fetch user resume details from db
 * @returns {Promise<Object>} - The fetched resume data
 */

export const getResumeDetails = async()=>{
  try{
    const response = await api.get("/my-resume/get-details");
    return response.data.data;
  }catch(err){
    console.error("Error fetching resume details:", err);
    throw err;
  }
}



/**
 * @function submitResumeDetails
 * @description submit user resume details to db
 * @returns {Promise<Object>} - The fetched resume data
 */

export const submitResumeDetails = async(data)=>{
  try{
    const response = await api.post("/my-resume/save-details",data);
    return response.data;
  }catch(err){
    console.error("Error submitting resume details:", err);
    throw err;
  }
}