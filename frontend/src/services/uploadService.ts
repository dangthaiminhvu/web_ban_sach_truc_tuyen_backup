import { AppConfig } from "../config/appConfig";

const uploadBase = AppConfig.routes.uploadUrl; // "/cloudinary"

// ✅ Upload file lên Cloudinary
export const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await AppConfig.api.post(uploadBase, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data; // { file: "https://res.cloudinary.com/.../abc.pdf" }
};
