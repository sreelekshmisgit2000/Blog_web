import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getPosts = () => API.get("posts/");
export const getPost = (id) => API.get(`posts/${id}/`);
export const createPost = (data, token) =>
  API.post("posts/", data, { headers: { Authorization: `Bearer ${token}` } });
export const updatePost = (id, data, token) =>
  API.put(`posts/${id}/`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deletePost = (id, token) =>
  API.delete(`posts/${id}/`, { headers: { Authorization: `Bearer ${token}` } });
export const likePost = (id, token) =>
  API.post(`posts/${id}/like/`, {}, { headers: { Authorization: `Bearer ${token}` } });
export const getComments = (postId) => API.get(`comments/?post=${postId}`);
export const addComment = (data, token) =>
  API.post("comments/", data, { headers: { Authorization: `Bearer ${token}` } });
