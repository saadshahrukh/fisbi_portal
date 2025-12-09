import axios from "axios";
import { encryptData, decryptData } from "./crypto";

const baseURL = process.env.NEXT_PUBLIC_BASE_URL;

class Service {
  constructor(router) {
    this.api = axios.create({
      baseURL,
    });
    this.router = router;
  }

  async getHeaders() {
    const token = localStorage.getItem("authToken");
    const roleEncrypted = localStorage.getItem("role");

    if (!token || !roleEncrypted) return null;

    const role = await decryptData(roleEncrypted);

    return role
      ? {
          Authorization: `Bearer ${token}`,
          source: role,
        }
      : null;
  }

  async get(url, id = null) {
    try {
      const fullUrl = id ? `${url}${id}` : url;
      const headers = await this.getHeaders();
      const response = await this.api.get(fullUrl, { headers });
      return response?.data;
    } catch (error) {
      this.handleError(error);
      return error?.response?.data;
    }
  }

  async post(url, data) {
    try {
      const headers = await this.getHeaders();
      const response = await this.api.post(url, data, { headers });
      return response?.data;
    } catch (error) {
      this.handleError(error);
      return error?.response?.data;
    }
  }

  async patch(url, data) {
    try {
      const headers = await this.getHeaders();
      const response = await this.api.patch(url, data, { headers });
      return response?.data;
    } catch (error) {
      this.handleError(error);
      return error?.response?.data;
    }
  }

async delete(url, id = null) {
  try {
    // Ensure there's exactly one slash
    const fullUrl = id ? `${url.replace(/\/$/, "")}/${id}` : url;
    const headers = await this.getHeaders();
    const response = await this.api.delete(fullUrl, { headers });
    return response?.data;
  } catch (error) {
    this.handleError(error);
    return error?.response?.data;
  }
}


  handleError(error) {
    if (error?.response) {
      const status = error.response.status;
      if (status === 401 || status === 403) {
        this.router.push("/login");
      } else {
        console.error("API error:", error.response.data);
      }
    } else {
      console.error("Unknown error:", error);
    }
  }
}

export default Service;
