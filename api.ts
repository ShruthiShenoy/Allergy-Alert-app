import axios from "axios";

const API = axios.create({
  baseURL: "http://10.124.175.7:5000", // ANDROID EMULATOR
  
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
