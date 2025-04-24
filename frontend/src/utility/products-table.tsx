import "../styles/asset-overview.css"
import { showToast } from "./toast";
import axios from "axios";

export const copyToClipboard = async (text: string,toast:any) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast(toast, "success", "Copied", "IFRIC ID copied to clipboard");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      showToast(toast, "error", "Error", error.response?.data.message);
    } else {
      showToast(toast, "error", "Error", "Failed to copy text");
    }
  }
};
